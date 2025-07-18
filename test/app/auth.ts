import { createApp } from "../../src/core/App";
import path from "path";
import { Config } from "../../src/index";
import { Auth } from "../../src/lib";




const configPath = path.join(__dirname, "config");
const app = await createApp("test", configPath);


let token = "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1aWQiOjgsImRhdGEiOnsidXNlcm5hbWUiOiJscWgxMjMifSwic2NlbmUiOiJ1c2VyIiwiaWF0IjoxNzUxNTU0MjA5LCJleHAiOjE3NTQxNDYyMDl9.Jp14BzEqLsTcumTpwMsf_c6p9h2GHemkzySJxF-8RyY";
const authConfig = Config.get("auth");

const auth = await Auth.src().config(authConfig.config).verifyToken(token);
console.log(auth);



