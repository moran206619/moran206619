#!name=WPS签到
#!desc=抓取 WPS Cookie 并每天 10:00 自动签到。需开启资源解析器；Cookie 抓到后可在面板关掉抓取开关，签到任务不受影响。
#!updated=2027-01-01
#!author=莫然
#!version=1.0
#!date=2026-12-31
#!homepage=https://github.com/moran206619/moran206619
#!requirement=Quantumult X 991+，开启资源解析器
#!arg switch 抓取Cookie = true
#!arg title 抓取Cookie = 抓取Cookie
#!arg info 抓取Cookie = Cookie 抓到后可关闭，签到任务不受影响

[rewrite_local]
{{{抓取Cookie}}}^https:\/\/personal-act\.wps\.cn\/activity-rubik\/activity\/page_info url script-request-header https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/wps/wps.cookie.js

[task_local]
0 10 * * * https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/wps/wps.js, tag=WPS签到, img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/wps.png, enabled=true

[mitm]
hostname = personal-act.wps.cn
