// ikuuu 签到：抓 Cookie + 每日自动签到
const KEY = "ikuuu_cookie";
if (typeof $request !== "undefined") {
  const cookie = $request.headers["Cookie"] || $request.headers["cookie"];
  if (cookie && (cookie.includes("uid=") || cookie.includes("key=") || cookie.includes("email="))) {
    const old = $prefs.valueForKey(KEY);
    $prefs.setValueForKey(cookie, KEY);
    if (old !== cookie) $notify("ikuuu 签到", "Cookie 获取成功", "可以关掉抓取开关，签到任务不受影响");
  } else {
    const names = cookie ? cookie.split(";").map(x => x.split("=")[0].trim()).join(",") : "无Cookie头";
    $notify("ikuuu 签到", "没抓到登录Cookie", "字段: " + names);
  }
  $done({});
} else {
  const cookie = $prefs.valueForKey(KEY);
  if (!cookie) {
    $notify("ikuuu 签到", "签到失败", "还没抓到 Cookie，先打开 ikuuu.top/user 登录一次");
    $done();
  } else {
    $task.fetch({
      url: "https://ikuuu.top/user/checkin",
      method: "POST",
      headers: { "Cookie": cookie, "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" }
    }).then(resp => {
      let msg = resp.body;
      try { msg = JSON.parse(resp.body).msg || msg; } catch (e) {}
      $notify("ikuuu 签到", resp.statusCode === 200 ? "签到结果" : "签到失败 " + resp.statusCode, String(msg).slice(0, 100));
      $done();
    }, err => {
      $notify("ikuuu 签到", "签到失败", String(err).slice(0, 100));
      $done();
    });
  }
}
