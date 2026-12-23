import assert from "node:assert/strict";
import { test } from "node:test";
import fs from "node:fs";
import { randomUUID } from "node:crypto";
import { NextRequest } from "next/server.js";
import { researchRequestSchema, researchVersion, researchChannel, responseOptions, firstInvalidQuestion, problemSchema } from "../src/lib/research/questions.ts";
import { researchCopy, getQuestionOptions } from "../src/lib/research/copy.ts";
import { getActiveResearch, getResearchDatabase, researchRuntimeKeys, validateResearchRuntimeConfiguration } from "../src/lib/research/runtime.mjs";
import { storeResearchResponse, readResearchPage, readResearchCounts } from "../src/lib/research/repository.ts";
import { researchCsv, csvCell } from "../src/lib/research/export.ts";
import { createResearchHandler } from "../src/lib/research/handler.ts";
import { createResearchAdminHandler } from "../src/lib/research/admin-handler.ts";
import { runtimeEnvKeys, buildRuntimeEnv } from "../scripts/deploy/runtime-env.mjs";
import { ENVIRONMENT_CONTRACT } from "../config/doppler-contract.mjs";
import { resolveInvalidPageLocale } from "../src/lib/not-found-response.ts";

const locales = ["en","tr","es","id","pt","it"];
const copy = Object.fromEntries(locales.map(l=>[l,"Synthetic test notice, not an actual privacy disclosure. ".repeat(3)]));
const notice = {version:"synthetic-notice",closeAt:"2099-01-01T00:00:00Z",text:copy};
const env = {
  RESEARCH_ENABLED:"true",RESEARCH_NOTICE_B64:Buffer.from(JSON.stringify(notice)).toString("base64url"),
  RESEARCH_DB_NAME:"fixture_research",RESEARCH_DB_WRITE_USER:"fixture_writer",RESEARCH_DB_WRITE_PASSWORD:"fixture-write",
  RESEARCH_DB_READ_USER:"fixture_reader",RESEARCH_DB_READ_PASSWORD:"fixture-read",RESEARCH_ADMIN_TOKEN:"R".repeat(48),
};
const sample = () => ({
  version:researchVersion,noticeVersion:notice.version,submissionId:randomUUID(),locale:"tr",country:"TR",
  adult:true,voluntary:true,firstParticipation:true,channel:"whatsapp",website:"",
  answers:{q2:"tenant",q3:"once",q4:["official","app"],q5:"text",q5Text:"Synthetic fixture",q6:"4",q7:["privacy","price"],q8:["event","history"],q9:"2500_4999",q10:["reference_test","warranty"],q11:"unknown",q11Text:"",q12:""},
});
const body = (payload, headers={}) => new NextRequest("https://sismosmart.com/api/research",{
  method:"POST",headers:{"Content-Type":"application/json",...headers},body:typeof payload==="string"?payload:JSON.stringify(payload),
});

test("all six translations map every canonical option, and locale does not change eligibility or price market",()=>{
  for (const locale of locales) {
    assert.equal(resolveInvalidPageLocale("/"+locale+"/research"),null);
    assert.ok(researchRequestSchema.safeParse({...sample(),locale}).success);
    for (const [key,values] of Object.entries(responseOptions)) {
      assert.equal(researchCopy[locale].options[key].length,values.length);
      assert.deepEqual(getQuestionOptions(locale,key).map(option=>option.value),values);
      assert.ok(getQuestionOptions(locale,key).every(option=>typeof option.label==="string" && option.label.trim().length>0));
      assert.ok(researchCopy[locale].questions[key]);
    }
    assert.ok(researchCopy[locale].questions.q12);
  }
  assert.equal(resolveInvalidPageLocale("/zz/research"),"en");
  assert.equal(researchChannel("whatsapp"),"whatsapp");
  assert.equal(researchChannel("person@example.test"),"direct");
});

test("schema retains every selected value, canonicalizes order and rejects noneligible, duplicate, contradictory and oversized inputs",()=>{
  const valid = sample();
  assert.deepEqual(researchRequestSchema.parse(valid).answers.q4,["app","official"]);
  for (const patch of [{country:"US"},{adult:false},{voluntary:false},{firstParticipation:false},{locale:"de"},
    {version:"unknown"},{website:"spam"},{channel:"https://tracker.invalid"},{email:"fixture@example.test"},{submissionId:"invalid"}]) {
    assert.equal(researchRequestSchema.safeParse({...valid,...patch}).success,false,JSON.stringify(patch));
  }
  for (const patch of [{q4:[]},{q4:["app","app"]},{q4:["none","app"]},{q8:["unknown","event"]},{q7:"price"},
    {q5:"text",q5Text:"  "},{q5:"none",q5Text:"unexpected"},{q11:"text",q11Text:""},
    {q12:"x".repeat(501)},{q9:"1000_USD"},{q3:"unrecognized"},{email:"fixture@example.test"}]) {
    assert.equal(researchRequestSchema.safeParse({...valid,answers:{...valid.answers,...patch}}).success,false,JSON.stringify(patch));
  }
});

test("activation requires valid complete notices, separate restricted identities, explicit flag and an unexpired collection period",()=>{
  assert.equal(getActiveResearch({}),null);
  assert.equal(getActiveResearch({...env,RESEARCH_ENABLED:"false"}),null);
  assert.equal(getActiveResearch(env,Date.parse("2099-01-01T00:00:00Z")),null);
  assert.equal(getActiveResearch(env).version,notice.version);
  for (const patch of [{RESEARCH_NOTICE_B64:"invalid"},{RESEARCH_DB_READ_USER:env.RESEARCH_DB_WRITE_USER},{RESEARCH_DB_WRITE_USER:"root"},
    {CMS_DB_USER:env.RESEARCH_DB_WRITE_USER},{RESEARCH_ADMIN_TOKEN:"short"},{CMS_ADMIN_TOKEN:env.RESEARCH_ADMIN_TOKEN},
    {RESEARCH_DB_READ_PASSWORD:""}]) {
    assert.equal(getActiveResearch({...env,...patch}),null);
    assert.throws(()=>validateResearchRuntimeConfiguration({...env,...patch}),/RESEARCH_CONFIG_INCOMPLETE/);
  }
  for (const malformed of [
    {...notice,version:undefined},{...notice,version:null},{...notice,version:123},{...notice,version:["valid"]},
    {...notice,closeAt:"2099-02-30T00:00:00Z"},
  ]) {
    const patched = {...env,RESEARCH_NOTICE_B64:Buffer.from(JSON.stringify(malformed)).toString("base64url")};
    assert.equal(getActiveResearch(patched),null);
    assert.throws(()=>validateResearchRuntimeConfiguration(patched),/RESEARCH_CONFIG_INCOMPLETE/);
  }
  for (const patch of [
    {RESEARCH_DB_READ_PASSWORD:env.RESEARCH_DB_WRITE_PASSWORD},
    {CMS_DB_NAME:env.RESEARCH_DB_NAME},
    {CMS_DB_PASSWORD:env.RESEARCH_DB_WRITE_PASSWORD},
  ]) {
    assert.equal(getActiveResearch({...env,...patch}),null);
    assert.throws(()=>validateResearchRuntimeConfiguration({...env,...patch}),/RESEARCH_CONFIG_INCOMPLETE/);
  }
  const missingLocale={...notice,text:{en:copy.en}};
  assert.equal(getActiveResearch({...env,RESEARCH_NOTICE_B64:Buffer.from(JSON.stringify(missingLocale)).toString("base64url")}),null);
  assert.equal(getResearchDatabase("write",env).host,"localhost");
  assert.throws(()=>validateResearchRuntimeConfiguration({RESEARCH_ENABLED:"yes"}),/INVALID_FLAG/);
});

test("runtime allowlists deliver approved key names only; invalid activation is rejected before deploy packaging",()=>{
  for (const key of researchRuntimeKeys) {
    assert.ok(runtimeEnvKeys.includes(key));
    assert.ok(ENVIRONMENT_CONTRACT[key]);
    assert.equal(ENVIRONMENT_CONTRACT[key].required,false);
  }
  const common={CONTACT_FORM_ENDPOINT:"https://fixture.invalid/contact",WAITLIST_FORM_ENDPOINT:"https://fixture.invalid/waitlist"};
  assert.throws(()=>buildRuntimeEnv({...common,RESEARCH_ENABLED:"true"}),/RESEARCH_CONFIG_INCOMPLETE/);
  assert.doesNotThrow(()=>buildRuntimeEnv({...common,...env}));
});

test("store acknowledges only a committed insert or identical replay; conflicting IDs never overwrite",async()=>{
  const data=researchRequestSchema.parse(sample());
  let saved;
  let inserts=0;
  const db={async execute(query,params){
    assert.equal(query.timeout,3000);
    if (query.sql.startsWith("INSERT")) {
      assert.match(query.sql,/VALUES \(\?,\?,\?,\?,\?,\?,\?,\?,\?\)/);
      assert.equal(params.length,9);
      if (saved) throw Object.assign(new Error("duplicate"),{code:"ER_DUP_ENTRY"});
      saved=params;inserts++;
      return [{affectedRows:1}];
    }
    assert.equal(query.sql,"SELECT payload_hash FROM research_response WHERE submission_id = ?");
    assert.deepEqual(params,[data.submissionId]);
    return [[{payload_hash:saved[1]}]];
  }};
  assert.equal(await storeResearchResponse(db,data),"stored");
  assert.equal(await storeResearchResponse(db,data),"stored");
  assert.equal(await storeResearchResponse(db,{...data,answers:{...data.answers,q6:"5"}}),"conflict");
  assert.equal(inserts,1);
  assert.deepEqual(JSON.parse(saved[7]).q4,["app","official"]);
  assert.equal(JSON.stringify(saved).includes("cf-connecting-ip"),false);
  await assert.rejects(()=>storeResearchResponse({execute:async()=>{throw new Error("failed");}},data),/failed/);
});

test("public handler fails closed and stores only validated responses with the active notice",async()=>{
  let saved=0;
  const make=(active,outcome="stored")=>createResearchHandler({active:()=>active,store:async value=>{
    assert.equal(value.noticeVersion,notice.version);saved++;return outcome;
  }});
  assert.equal((await make(null)(body(sample()))).status,503);
  const handler=make(notice);
  assert.equal((await handler(body(sample(),{origin:"https://other.invalid"}))).status,403);
  assert.equal((await handler(body(sample(),{"content-type":"text/plain"}))).status,415);
  assert.equal((await handler(body("{not-json"))).status,400);
  assert.equal((await handler(body({...sample(),noticeVersion:"old"}))).status,409);
  assert.equal((await handler(body({...sample(),adult:false}))).status,400);
  assert.equal((await handler(body("x".repeat(16385)))).status,413);
  assert.equal(saved,0);
  const success=await handler(body(sample()));
  assert.equal(success.status,200);
  assert.deepEqual(await success.json(),{ok:true});
  assert.equal(success.headers.get("cache-control"),"no-store");
  assert.equal(saved,1);
  assert.equal((await make(notice,"conflict")(body(sample()))).status,409);
  const unavailable=createResearchHandler({active:()=>notice,store:async()=>{throw new Error("synthetic storage outage");}});
  assert.equal((await unavailable(body(sample()))).status,503);
});

test("separate admin API denies unauthenticated or browser-origin calls, validates pagination and exports bounded CSV without formula injection",async()=>{
  let reads=0;
  const row={row_id:"1",survey_version:researchVersion,notice_version:notice.version,locale:"tr",country:"TR",channel:"direct",
    answers_json:JSON.stringify({...sample().answers,q12:' =HYPERLINK("https://fixture.invalid")'}),received_at:new Date("2026-12-09T12:00:00Z")};
  const admin=createResearchAdminHandler({env,counts:async()=>{reads++;return[{version:researchVersion,total:"1"}];},
    page:async after=>{reads++;assert.equal(after,"0");return[row];}});
  const request=(query="",token="",origin)=>new Request("https://sismosmart.com/api/admin/research"+query,
    {headers:{...(token?{authorization:"Bearer "+token}:{}),...(origin?{origin}:{})}});
  assert.equal((await admin(request())).status,401);
  assert.equal((await admin(request("","C".repeat(48)))).status,401);
  assert.equal((await admin(request("",env.RESEARCH_ADMIN_TOKEN,"https://sismosmart.com"))).status,403);
  assert.equal((await admin(request("?format=csv&after=18446744073709551616",env.RESEARCH_ADMIN_TOKEN))).status,400);
  assert.equal(reads,0);
  const summary=await admin(request("",env.RESEARCH_ADMIN_TOKEN));
  assert.equal(summary.status,200);
  assert.equal(summary.headers.get("cache-control"),"private, no-store");
  const csv=await admin(request("?format=csv",env.RESEARCH_ADMIN_TOKEN));
  assert.equal(csv.status,200);
  assert.match(csv.headers.get("content-type"),/text\/csv/);
  assert.equal(csv.headers.get("x-next-cursor"),"");
  const text=await csv.text();
  assert.match(text,/' =HYPERLINK/);
  assert.match(text,/official;app/);
  assert.equal(csvCell("@formula"),"\"'@formula\"");
  assert.equal(csvCell("a,b"),'"a,b"');
  assert.equal(researchCsv([row]).includes("submission_id"),false);
});

test("SQL export uses parameterized bounded paging and separates notice-version cohorts",async()=>{
  const db={
    async execute(query,params){assert.match(query.sql,/WHERE row_id > \? ORDER BY row_id LIMIT \?/);assert.deepEqual(params,["5",500]);return [[]];},
    async query(query){assert.match(query.sql,/GROUP BY survey_version,notice_version,country,locale,channel/);return [[{survey_version:researchVersion,notice_version:"v",country:"TR",locale:"tr",channel:"direct",total:2}]];}
  };
  assert.deepEqual(await readResearchPage(db,"5"),[]);
  assert.deepEqual(await readResearchCounts(db),[{version:researchVersion,noticeVersion:"v",country:"TR",locale:"tr",channel:"direct",total:"2"}]);
});

test("research page is outside marketing layout, non-indexable and migration only adds isolated table",()=>{
  const page=fs.readFileSync("src/app/[locale]/research/page.tsx","utf8");
  assert.match(page,/index:false, follow:false/);
  assert.doesNotMatch(page,/CookieConsent|Clarity|GoogleAnalytics|data-analytics/);
  assert.match(fs.readFileSync("next.config.ts","utf8"),/private, no-store/);
  const migration=fs.readFileSync("migrations/002_research_responses.sql","utf8");
  assert.match(migration,/CREATE TABLE IF NOT EXISTS research_response/);
  assert.match(migration,/UNIQUE KEY research_submission_id \(submission_id\)/);
  assert.doesNotMatch(migration,/\b(ALTER|DROP|TRUNCATE|DELETE|GRANT)\b/i);
});

test("a rejected step points at the first unanswered question in form order",()=>{
  const step=problemSchema.safeParse({q2:"owner",q3:"once",q4:[],q5:"text",q5Text:"",q6:"3",q7:[]});
  assert.equal(firstInvalidQuestion(step.error.issues),"q4");
  const request=researchRequestSchema.safeParse({...sample(),answers:{...sample().answers,q11:"text",q11Text:""}});
  assert.equal(firstInvalidQuestion(request.error.issues),"q11");
  assert.equal(firstInvalidQuestion(researchRequestSchema.safeParse({...sample(),noticeVersion:""}).error.issues),null);
});

test("the research page forbids edge transformation so no third-party script is injected",async()=>{
  const {default:config}=await import("../next.config.ts");
  const rule=(await config.headers()).find(entry=>entry.source==="/:locale/research");
  const cache=rule.headers.find(header=>header.key==="Cache-Control").value;
  assert.deepEqual(cache.split(", "),["private","no-store","no-transform"]);
});

