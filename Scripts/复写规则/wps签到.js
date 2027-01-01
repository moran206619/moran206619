#!name=WPS签到
#!desc=抓取 WPS Cookie 并每天 10:00 自动签到。需开启资源解析器。
#!author=MaYIHEI
#!version=1.0
#!updated=2027-01-01
#!homepage=https://github.com/MaYIHEI/paperclip

[rewrite_local]
^https:\/\/personal-act\.wps\.cn\/activity-rubik\/activity\/page_info url script-request-header https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/wps/wps.cookie.js

[task_local]
0 10 * * * https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/wps/wps.js, tag=WPS签到, img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/wps.png, enabled=true

[mitm]
hostname = personal-act.wps.cn
