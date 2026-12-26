# Technical claims register

Claim evidence last reviewed: 2026-10-01

Review policy last revised: 2026-12-01

## Purpose

This register governs high-impact product, safety, security, privacy, certification, and operational claims published by SismoSmart. It is an engineering and content-control record, not legal advice. The public site must not present a design target, roadmap item, simulation result, or unverified estimate as a deployed and independently validated capability.

Every material claim needs four things before publication: a **Claim class**, an **Evidence status**, **Approved wording**, and a **Translation rule**. Review the register before launch, after a material architecture change, and before adding a new locale. Seek responsible domain and legal review when required by the risk and applicable law, as described below.

## Status vocabulary

- **Deployed and observed:** verified on the current website or production control plane with repeatable evidence.
- **Implemented, validation pending:** code or hardware exists, but pilot validation, independent testing, or production evidence is incomplete.
- **Design target:** planned behavior or specification; it must be written as a target, not a current fact.
- **Roadmap:** intended future work with no delivery guarantee.
- **Prohibited absolute:** wording that must not be used because it implies certainty the evidence cannot support.

## Claim matrix

| Claim class | Evidence status | Approved wording | Required evidence and owner |
| --- | --- | --- | --- |
| Website availability, HTTPS, security headers, consent | Deployed and observed | State only the controls verified by CI, production-health, Lighthouse, and security workflows. | Exact-SHA workflow evidence; Web/Operations owner. |
| Sensor model, sample rate, range, noise floor, and sensitivity comparisons | Design target until a frozen bill of materials and bench report exist | “The current design targets an ADXL355-class sensor, 250 Hz three-axis sampling, and the documented noise objective.” Do not use “lab-grade” or phone-sensitivity multiples as validated facts without a cited test report. | Signed BOM, calibration method, raw measurements, environmental conditions; Hardware owner. |
| STA/LTA and event detection | Implemented or design target; pilot validation pending | “Pilot calibration is intended to distinguish common building noise from shaking; false positives and missed events remain possible.” | Versioned algorithm, labelled test corpus, threshold rationale, false-positive/false-negative results, pilot validation. |
| Earthquake early warning, building safety, damage, and emergency outcomes | Prohibited absolute | “SismoSmart is not an emergency service, is not an official warning system, and cannot determine whether a building is safe. Follow official alerts and qualified engineers.” | No marketing exception. Any later claim requires formal product, engineering, regulatory, and legal approval. |
| Natural-frequency change and structural-health interpretation | Validation pending | “A change in measured vibration characteristics may provide engineers with additional evidence; it is not a diagnosis.” | Sensor validation, baseline methodology, uncertainty bounds, engineer review, pilot case evidence. |
| On-device siren (within 1 second of the threshold, at least 85 dB(A) at 3 meters, no internet or phone needed) | Design target; not measured yet | “We're targeting an on-device siren that sounds within 1 second of shaking passing the threshold.” Always say that it sounds after shaking has started and is not an earthquake early warning. Never present it as a safety guarantee. | Shake-table delay test, sound-level measurement, false-alarm results from field days. |
| Continuous recording (at least 120 days at 250 Hz on a 32 GB card) and connectivity (Ethernet, Wi-Fi, Bluetooth setup) | Design target; not measured yet | Use “target,” “designed to,” or “planned.” Do not state the recording length or outage behavior as achieved. | Card capacity, sudden power-loss and reconnection tests, firmware/build identifiers. |
| Cloud correlation, notification timing, offline buffering, and 24-hour battery backup | Design target until end-to-end pilot validation | Use “designed to,” “target,” or “planned” and name dependencies such as connectivity, power, device placement, and cloud availability. | End-to-end test plan, timestamps, outage cases, firmware/build identifiers, pilot evidence. |
| Encryption, signed firmware, encrypted flash, unique device keys, OTA rollback | Website controls are deployed; device controls are roadmap/design targets | Distinguish current website HTTPS from planned device security. Never say device traffic is end-to-end encrypted until the implemented protocol and key lifecycle are reviewed. | Threat model, protocol configuration, key provisioning record, firmware signing and rollback tests; Security/Hardware owners. |
| CE, RED, BTK, RoHS, WEEE, FCC, or other certification | Roadmap until a certificate or formal approval exists | “Certification is planned/targeted.” Do not use “certified,” “approved,” or a certification mark before documentary evidence exists. | Certificate, scope, model identifier, issuer, validity dates; Compliance owner. |
| Data residency, international transfers, retention, and lawful basis | Pilot policy pending | “Before device data is collected, the pilot agreement will identify processing locations, transfers, retention, and the applicable legal basis.” Avoid an absolute statement that all data stays in one country without a verified architecture and approved policy. | Data-flow inventory, processor/subprocessor list, DPA/pilot agreement, retention schedule, privacy review. |
| Privacy, anonymisation, and research access | Policy and implementation dependent | State what the current website collects. Describe device/research flows as future and conditional until contracts and technical controls exist. | Data inventory, consent basis, access controls, anonymisation assessment, agreement template. |
| Market size, pricing, unit economics, fundraising, runway, grants, and roadmap dates | Dated planning assumptions | Label as estimates or targets and attach an “as of” date in investor material. They must not be represented as audited results or committed delivery dates. | Approved financial model/source, owner, review date. |

## Translation rule

1. English is the control wording for this register; Turkish is the first reviewed operational translation.
2. Every locale must preserve modality and uncertainty. “Designed to,” “target,” “may,” “planned,” and “validation pending” must never become a statement of current certainty.
3. The phrases **not an emergency service**, **does not determine whether a building is safe**, and **pilot validation** must retain their full safety meaning in every translation.
4. New or materially changed certification, performance, legal or data-residency claims require a qualified review of the underlying evidence and the affected language. Exact translations of existing supported wording, and removal or qualification of unsupported claims, do not require a separate reviewer solely because a locale is involved.
5. AI-assisted and human translations follow the same evidence, meaning and safety requirements. Compare each affected locale with the control wording, record the checks and any uncertainty in the pull request, and verify rendered content. Do not publish a translation whose material meaning cannot be verified.

## Review and release process

- A pull request changing a registered claim must identify the claim class, evidence link or evidence status, and all affected locales.
- CI verifies canonical/hreflang, sitemap, browser accessibility, and the presence of the global safety and pre-launch notices.
- **Routine, evidence-preserving changes:** grammar, clarity, translations within approved evidence boundaries, removal of unsupported claims, and explicit qualification of design targets or pilot limitations may proceed through the normal PR and CI process without separate human editorial approval. Record the evidence status, affected locales, semantic comparison, safety checks and relevant rendered-output verification. CI alone does not verify factual claims.
- **Material new or stronger claims:** new or expanded product capabilities, measurable performance or safety claims, certification, privacy/data-residency promises, and legal or investment representations require appropriate evidence and responsible domain review before publication; obtain qualified legal or regulatory review where applicable. Do not treat an agent review as independent expert sign-off. If evidence is missing or meaning uncertain, omit the claim or retain the existing supported limitation.
- Never weaken the prohibited absolutes, official-alert/engineering disclaimers, or product-stage limitations. The normal repository review, security, CI and deployment gates remain unchanged.
- General substantiation references: [Türkiye Ministry of Trade — commercial advertising and unfair commercial practices](https://tuketici.ticaret.gov.tr/yayinlar/tuketici-bilgi-rehberi/ticari-reklamlar-ve-haksiz-ticari-uygulamalar-hakkinda-bilgilendirme); [EU Unfair Commercial Practices Directive, Articles 6, 7 and 12](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:02005L0029-20260927). These references are not a legal determination for any particular product or market.
- Evidence links may point to private controlled records. Secrets, personal data, customer data, and confidential raw reports must not be copied into this repository.
- Re-review occurs quarterly, before a pilot begins, before certification claims change, and after any product incident or material architecture change.
