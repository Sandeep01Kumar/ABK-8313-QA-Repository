# 1. Value Delivered

Your server now answers two addresses, each with a reply of its own, and it has stopped treating every address as the same one. Anyone who asks for `/good-evening` receives a plain-text `Good evening`; anyone who asks for `/` receives exactly the `Hello, World!` response they have always received; and a path you have not published no longer receives the home page's reply. That is a precisely bounded change to a live service, and it would have held one of your engineers for 14 hours — 1.8 working days — with the testing, review and corrections it needed included. With an AI coding assistant, the work would have held that engineer for every one of those hours, because an assistant starts when an engineer starts it, steers it and checks what comes back. With Blitzy your team approves the plan beforehand and reviews the result afterwards, and your engineers were free for other work in between.

```mermaid
%%{init: {"theme": "base", "fontFamily": "Inter, Segoe UI, Helvetica, Arial, sans-serif", "layout": "dagre", "htmlLabels": true, "flowchart": {"theme": "base", "look": "classic", "htmlLabels": true, "padding": 3, "nodeSpacing": 16, "rankSpacing": 22, "diagramPadding": 2, "wrappingWidth": 200}, "themeVariables": {"fontSize": "15px", "primaryColor": "#F4F1FE", "primaryTextColor": "#333333", "primaryBorderColor": "#F4F1FE", "lineColor": "#5B39F3"}, "themeCSS": ".nodeLabel { display: block; box-sizing: border-box; width: 172px; padding: 10px 0 } .nodeLabel b { display: block; font-size: 28px; line-height: 34px; font-weight: 600; color: #5B39F3 }"}}%%
flowchart LR
    tile0["<b>14</b>engineer-hours"] ~~~ tile1["<b>$1,400</b>cost avoided"] ~~~ tile2["<b>3 hours</b>Blitzy run time"]
```

**Who the work holds, and for how long.** One block is one engineer for one calendar day.

```mermaid
%%{init: {"theme": "base", "fontFamily": "Inter, Segoe UI, Helvetica, Arial, sans-serif", "gantt": {"displayMode": "compact", "useWidth": 600, "barHeight": 16, "barGap": 0, "topPadding": 28, "leftPadding": 184, "rightPadding": 28, "gridLineStartPadding": 4, "fontSize": 15, "sectionFontSize": 15, "topAxis": true}, "themeVariables": {"taskBkgColor": "#2D1C77", "activeTaskBkgColor": "#5B39F3", "taskTextOutsideColor": "#333333", "taskTextDarkColor": "#333333", "sectionBkgColor": "#FFFFFF", "altSectionBkgColor": "#FFFFFF", "sectionBkgColor2": "#FFFFFF", "titleColor": "#333333", "textColor": "#666666"}, "themeCSS": ".task { stroke: #FFFFFF; stroke-width: 2px; rx: 3px } .active0 { stroke-width: 0 } .taskText, .taskTextOutsideRight, .taskTextOutsideLeft, .grid .tick, .grid ~ .grid .domain { display: none } .grid .domain { display: block; stroke: #FFFFFF; stroke-width: 3000px } .grid ~ .grid .tick { display: block } .grid .tick line { stroke: #E4DEFD } .grid .tick text { font-size: 12px; transform: translateY(-5px) } .activeText0 { display: block } .activeText0:not(.taskTextOutsideRight) { fill: #FFFFFF !important } .sectionTitle0 { transform: translateX(-10px) } .task1 { transform: translateY(8px) } .task2 { transform: translateY(16px) } .task3 { transform: translateY(24px) } .sectionTitle1 { transform: translate(-10px, 8px) } .sectionTitle2 { transform: translate(-10px, 16px) } .sectionTitle3 { transform: translate(-10px, 24px) }"}}%%
gantt
    dateFormat YYYY-MM-DD
    axisFormat Day %-d
    tickInterval 1day
    weekday monday
    todayMarker off
    section Blitzy, 0.1 days
    none of your engineers :active, 2001-01-01, 2.3h
    section 1 engineer, 2.4 days
    held :2001-01-01, 24h; held :2001-01-02, 24h; held :2001-01-03, 9.5h
```

For a team whose roadmap is already full, that is where the value lies: a small, exacting change to a running service is the work that usually has no slot to go into. It arrived, was checked, and reached you without taking any of those 1.8 working days from the work you have waiting.

# 2. What You Can Do Now

Your server publishes two addresses and answers each of them on its own terms. A new page can go live beside the existing one while the reply your current callers depend on stays exactly as it was, and an address you never published no longer borrows the home page's reply, so what your server answers is what you chose to publish. When it starts, it says so only after it has really taken its address and port, so a second copy that could not start fails aloud instead of announcing itself as ready. And the change arrives with the one dependency it needs declared alongside it, installed on a path that leaves the lockfile your builds track untouched.

**Completed hours by capability.**

```mermaid
%%{init: {"theme": "base", "fontFamily": "Inter, Segoe UI, Helvetica, Arial, sans-serif", "xyChart": {"width": 600, "height": 152, "showDataLabel": true, "showDataLabelOutsideBar": true, "plotReservedSpacePercent": 45, "xAxis": {"labelFontSize": 15, "labelPadding": 8, "showTick": false, "axisLineWidth": 1}, "yAxis": {"showLabel": false, "showTick": false, "showTitle": false, "showAxisLine": false}}, "themeVariables": {"xyChart": {"backgroundColor": "#FFFFFF", "plotColorPalette": "#5B39F3", "xAxisLabelColor": "#333333", "xAxisLineColor": "#C9C2E8", "dataLabelColor": "#333333"}}, "themeCSS": ".left-axis text { font-size-adjust: 0.52 } .bar-plot-0 text { font-size: 15px; font-weight: 600 } .bar-plot-0 rect { rx: 2px }"}}%%
xychart-beta horizontal
    x-axis ["Answer a second web address", "Start up with a readiness signal", "Install with one declared dependency", "Keep your current response unchanged"]
    y-axis 0 --> 8
    bar [6, 5, 2, 1]
```

| Capability | What it gives you | Hours | Value |
|---|---|---|---|
| Answer a second web address | Callers who ask for the new address get a reply of their own, while callers of the existing address keep exactly the reply they had. A path you have not published no longer receives the home page's reply. | 6 | $600 |
| Start up with a readiness signal | Whoever starts the server learns it is up only once it is genuinely listening, and a second copy that could not take the address and port fails loudly instead of claiming to be ready. | 5 | $500 |
| Install with one declared dependency | The single dependency the server needs is declared with the change, and installing resolves it without disturbing the lockfile your builds rely on. | 2 | $200 |
| Keep your current response unchanged | Existing callers see no change at all: the address they already use returns the same status, the same content type and the same text, character for character. | 1 | $100 |

# 3. What Is On Your Branch

Everything you now own is production code: 14 billed lines across the two files at the root of your repository — the server that answers both addresses and the manifest that declares the one dependency it installs from. A maintainer finds each reply the server gives in one place, with the whole of the change small enough to hold in view at once, and nothing generated or vendored standing between them and it.

Code, comments and removed lines are billed and blank lines are not. Your 14 billed lines are all code; there are 3 further blank lines in the delivered files, and those are not charged.

| Category | Files | Code | Comments | Removed | Blank |
|---|---|---|---|---|---|
| Production code | 2 | 14 | 0 | 0 | 3 |

# 4. How It Was Proven

Your team receives this work already checked, and the 14 completed hours include the testing, review and corrections your own engineers would otherwise have spent on it. Nine reviews read every delivered line against the plan the work was agreed from. Eight test runs exercised the running server the way its callers do, from starting it to the reply each address returns. One issue was found while the work was being checked, and the Project Guide records how it was resolved.

**How the work was checked.**

```mermaid
%%{init: {"theme": "base", "fontFamily": "Inter, Segoe UI, Helvetica, Arial, sans-serif", "layout": "dagre", "htmlLabels": true, "flowchart": {"theme": "base", "look": "classic", "htmlLabels": true, "padding": 3, "nodeSpacing": 16, "rankSpacing": 22, "diagramPadding": 2, "wrappingWidth": 200}, "themeVariables": {"fontSize": "15px", "primaryColor": "#F4F1FE", "primaryTextColor": "#333333", "primaryBorderColor": "#F4F1FE", "lineColor": "#5B39F3"}, "themeCSS": ".nodeLabel { display: block; box-sizing: border-box; width: 172px; padding: 10px 0 } .nodeLabel b { display: block; font-size: 28px; line-height: 34px; font-weight: 600; color: #5B39F3 }"}}%%
flowchart LR
    tile0["<b>9</b>reviews"] --> tile1["<b>8</b>test runs"] --> tile2["<b>1</b>issue found"]
```

What those checks establish is what you can lean on now: each address returns the status, the content type and the exact text you agreed, the reply your existing callers depend on is unchanged character for character, and a server that cannot take its address and port reports the failure instead of announcing readiness. Those are the properties your callers and the people who operate the service rely on, and each of them was confirmed on the server itself before the work reached you.

# 5. How We Calculated This

Each figure above rests on the assumption stated beside it, so you can put in your own rate, your own team and your own hours and reach your own answer.

- **The hours — 14.** What one engineer working with an AI coding assistant would need for the completed work, with its testing, review and corrections included. They are the completed hours the Project Guide states, and they are the sum of the four capabilities' hours: 6, 5, 2 and 1.
- **The cost — $1,400.** Those 14 hours at $100 an hour. It is the engineering cost avoided, before the price of Blitzy; at your own rate, the same 14 hours give your own figure.
- **The working time — 1.8 working days.** Those 14 hours for one engineer who works 8 hours a day, 40 hours a week and 2,080 hours a year. This counts no weekends; the calendar days in the comparison do.
- **The comparison — 2.4 calendar days against 0.1.** The same 14 hours given to one engineer who works 8 hours a day on 5 of every 7 calendar days comes to 2.4 calendar days, with that engineer tied up for all of them. Blitzy ties up no engineer, and its 3 hours of run time come to 0.1 calendar day.
- **Your team's time.** Blitzy ties up no engineer while the run works. The time your team spends approving the plan before the work and reviewing the result after it is not counted anywhere in this report.
- **Blitzy's run time — 3 hours.** Each clock hour in which the work was under way, leaving out the hours it waited. The run works around the clock, so 24 of those hours make one calendar day.
- **The lines — 14 billed.** The lines this delivery is billed for at the delivered revision, `a36702eb`. The bill also charges the current Project Guide and this Value Report once each, and those lines are not in this report's figures.
- **The checks — 9 reviews, 8 test runs, 1 issue found.** The counts of those activities for this delivery, each review reading the delivered lines against the agreed plan and each test run exercising the running server the way its callers do.
