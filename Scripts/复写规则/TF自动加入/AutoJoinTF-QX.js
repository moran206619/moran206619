/*
 * TestFlight 自动加入（Quantumult X 版）
 * 原理参考 DecoAri/githubdulong 的 Auto_join_TF（Surge 版），改写为 QX API。
 *
 * 两种运行方式，同一个脚本：
 * 1. 重写模式（抓登录态）：打开 TestFlight App 时自动抓 session 并保存。
 * 2. 定时任务模式（自动加入）：每分钟查一次目标 TF，有空位自动发 accept 加入。
 *
 * 目标 TF 链接码写死在下面 TARGET_IDS，多个用逗号分隔。
 * 加入成功后会弹通知，并把该 ID 从待加入列表移除（存在 $prefs 里），
 * 全部加入后任务只空转不再请求，可以手动关掉任务和重写。
 */

const TARGET_IDS = ["VCIvwk2g"]; // Quantumult X 测试版
const KEY = {
  sessionId: "autotf_session_id",
  sessionDigest: "autotf_session_digest",
  requestId: "autotf_request_id",
  accountKey: "autotf_account_key",
  pending: "autotf_pending_ids",
};

if (typeof $request !== "undefined" && $request) {
  // ===== 重写模式：抓登录态 =====
  const url = $request.url;
  const m = url.match(/^https:\/\/testflight\.apple\.com\/v3\/accounts\/([^\/]+)\/apps$/);
  if (m) {
    const headers = {};
    Object.entries($request.headers || {}).forEach(([k, v]) => (headers[k.toLowerCase()] = v));
    const sid = headers["x-session-id"];
    const sdigest = headers["x-session-digest"];
    const rid = headers["x-request-id"];
    if (sid && sdigest && rid) {
      const first = !$prefs.valueForKey(KEY.sessionId);
      $prefs.setValueForKey(sid, KEY.sessionId);
      $prefs.setValueForKey(sdigest, KEY.sessionDigest);
      $prefs.setValueForKey(rid, KEY.requestId);
      $prefs.setValueForKey(m[1], KEY.accountKey);
      if (first) {
        $notify("TestFlight 自动加入", "登录态获取成功 🎉", "定时任务将每分钟尝试加入，成功后会通知你");
      }
      console.log("[AutoTF] 登录态已保存");
    } else {
      console.log("[AutoTF] 请求头里没找到 session 字段");
    }
  }
  $done({});
} else {
  // ===== 定时任务模式：尝试加入 =====
  !(async () => {
    const accountKey = $prefs.valueForKey(KEY.accountKey);
    const sid = $prefs.valueForKey(KEY.sessionId);
    if (!accountKey || !sid) {
      console.log("[AutoTF] 还没抓到登录态，先打开一次 TestFlight App");
      $done();
      return;
    }
    let pendingRaw = $prefs.valueForKey(KEY.pending);
    let pending = pendingRaw === null || pendingRaw === undefined ? TARGET_IDS.slice() : pendingRaw.split(",").filter(Boolean);
    if (pending.length === 0) {
      console.log("[AutoTF] 全部已加入，空转中（可手动关掉任务和重写）");
      $done();
      return;
    }
    const headers = {
      "X-Session-Id": sid,
      "X-Session-Digest": $prefs.valueForKey(KEY.sessionDigest),
      "X-Request-Id": $prefs.valueForKey(KEY.requestId),
    };
    for (const id of pending.slice()) {
      const base = `https://testflight.apple.com/v3/accounts/${accountKey}/ru/${id}`;
      try {
        const resp = await $task.fetch({ url: base, method: "GET", headers });
        if (resp.statusCode === 404) {
          console.log(`[AutoTF] ${id} 链接无效(404)，保留待查`);
          continue;
        }
        if (resp.statusCode !== 200) {
          console.log(`[AutoTF] ${id} 查询状态码 ${resp.statusCode}，登录态可能过期，打开 TF App 刷新`);
          continue;
        }
        const json = JSON.parse(resp.body);
        if (!json || !json.data) {
          console.log(`[AutoTF] ${id} 响应无 data，保留`);
          continue;
        }
        if (json.data.status === "FULL") {
          console.log(`[AutoTF] ${id} 测试已满，继续等`);
          continue;
        }
        // 有空位，发 accept
        const acc = await $task.fetch({ url: base + "/accept", method: "POST", headers });
        if (acc.statusCode === 200) {
          let name = id;
          try { name = JSON.parse(acc.body).data.name || id; } catch (e) {}
          pending = pending.filter((x) => x !== id);
          $prefs.setValueForKey(pending.join(","), KEY.pending);
          $notify("TestFlight 加入成功 🎉", name, pending.length ? `还剩 ${pending.join(",")}` : "全部加入完毕，可以关掉自动加入任务和重写了");
          console.log(`[AutoTF] ${name} 加入成功`);
        } else {
          console.log(`[AutoTF] ${id} accept 状态码 ${acc.statusCode}，保留重试`);
        }
      } catch (e) {
        console.log(`[AutoTF] ${id} 请求失败: ${e}`);
      }
    }
    $done();
  })();
}
