import {
  wsConnect
} from "./lib.O4CG7CWH.js";
import "./lib.4H42KJPA.js";
import {
  pubsub
} from "./lib.YEBTRFZ3.js";
import "./lib.CXHTMKUZ.js";
import "./lib.NU3PEJZE.js";
import "./lib.24ZFMY6U.js";
import "./lib.XCMQF4UO.js";
import "./lib.KO2KTNGK.js";

// ../simul/src/simul.home.ts
site.load.then(() => {
  wsConnect(`/socket/v5`, false, { params: { flag: "simul" } });
  pubsub.on("socket.in.reload", async () => {
    const rsp = await fetch("/simul/reload");
    const html = await rsp.text();
    $(".simul-list__content").html(html);
    pubsub.emit("content-loaded");
  });
});
//# sourceMappingURL=simul.home.CR6OAIHG.js.map
