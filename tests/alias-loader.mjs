import { registerHooks } from "node:module";

import { resolve } from "./alias-resolve.mjs";

registerHooks({ resolve });
