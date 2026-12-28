#!/usr/bin/env python3
"""Writes the pages in site/ and the one-file preview (docs/index.html) from the content below.

    python3 -I build.py

site/ is plain HTML and CSS, so hosting it needs nothing from this file. the stylesheet and scripts are
edited by hand. Running this overwrites hand edits to the HTML pages in site/.
Business details come from the public ecdigitalmarketing.us site. Do not add prices, clients, reviews or results
that Elías has not given.
"""
import base64
import html
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SITE = ROOT / "site"
DOMAIN = "https://ecdigitalmarketing.us"
NAME = "EC Digital Marketing"
EMAIL = "elias@ecdigitalmarketing.us"
PHONE, TEL = "(773) 719-7423", "+17737197423"
FACEBOOK = "https://www.facebook.com/ecdigitalmarketing"
e = html.escape

ICONS = {
    "social": '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98"/>',
    "content": '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    "seo": '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>',
    "web": '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
    "logo": '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/>',
    "card": '<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="11" r="2"/><path d="M5.5 16c.6-1.2 1.5-1.8 2.5-1.8s1.9.6 2.5 1.8M14 10h4M14 14h4"/>',
    "app": '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/>',
    "ai": '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>',
    "phone": '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92Z"/>',
    "text": '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z"/>',
    "mail": '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    "facebook": '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3Z"/>',
    "arrow": '<path d="M5 12h14M12 5l7 7-7 7"/>',
}


def icon(name):
    return ('<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" '
            f'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICONS[name]}</svg>')


ARROW = icon("arrow")

# The same eight services as the current site, in four groups.
GROUPS = [
    ("Social", "Be where your customers already are."),
    ("Search and web", "Be the one they find."),
    ("Brand", "Look like the business you are."),
    ("Apps and AI", "Let the tools do the busywork."),
]
SERVICES = [
    dict(id="social-media", group="Social", icon="social", title="Social media strategy", ask="social media",
         short="Profiles, posts and ads on the platforms your customers use every day.",
         long="Your customers connect, compare and buy on Instagram, Facebook, LinkedIn and YouTube. We tune your business "
              "profiles, plan what to post and keep the conversation going, so followers become customers.",
         points=["Profiles set up to attract the right people", "Posts planned around your business",
                 "Targeted ad campaigns", "Regular replies and engagement"]),
    dict(id="content", group="Social", icon="content", title="Content creation", ask="content",
         short="Photos, videos, blog posts and guides in your brand’s voice.",
         long="Good content answers the questions your customers are already asking. We make the photos, graphics, videos, "
              "blog posts and guides, in your brand’s voice, so people trust you before they call.",
         points=["Photos and graphics", "Short videos and reels", "Blog posts written to be found in search",
                 "Posts for your social media"]),
    dict(id="seo", group="Search and web", icon="seo", title="SEO", ask="SEO",
         short="Help people searching for what you sell find you first.",
         long="Search engine optimization (SEO) helps people who are already looking for what you sell find your business. "
              "We fix what holds your site back and build the pages that bring in searches.",
         points=["Keywords your customers really use", "Technical fixes to your website",
                 "Content that earns search traffic"]),
    dict(id="websites", group="Search and web", icon="web", title="Website design", ask="a website",
         short="Fast, mobile-friendly sites that turn visitors into customers.",
         long="A fast, mobile-friendly website built around your brand. It should look good, load quickly and make it easy "
              "to call, message or buy.",
         points=["Design tailored to your brand", "Works well on phones", "Pages that load fast"]),
    dict(id="logos", group="Brand", icon="logo", title="Logo design", ask="a logo", label="Made to work on",
         short="One identity that looks right everywhere you show up.",
         long="Your logo is the first thing people remember. We design one identity that looks right everywhere your "
              "business shows up.",
         points=["Your website and social media", "Business cards and banners", "Merch and ads"]),
    dict(id="business-cards", group="Brand", icon="card", title="Business cards", ask="business cards",
         short="Custom cards that match your brand.",
         long="Custom business cards that match your brand and leave a good impression after the handshake.",
         points=["Custom design, matched to your brand", "High-quality, creative layouts", "Fast turnaround"]),
    dict(id="apps", group="Apps and AI", icon="app", title="Custom apps", ask="a custom app",
         short="Apps built around how your business runs.",
         long="A custom app built around how your business runs. It can save your team time and give customers an easier "
              "way to reach you.",
         points=["Built for your day-to-day work", "Easy for you and your customers to use", "Keeps clients engaged"]),
    dict(id="ai", group="Apps and AI", icon="ai", title="AI for your business", ask="AI tools",
         short="Chatbots and tools that take routine work off your plate.",
         long="The right AI tools can take routine work off your plate. We set up what fits your business and skip what "
              "doesn’t.",
         points=["Chatbots that answer common questions", "Tools that save time on routine tasks",
                 "Data reports that show what is working"]),
]

# The six December 2026 posts, at their current addresses. Titles and dates are his; the one-line summaries are new.
# The post text itself is not copied here: each page has a marked spot for him to paste it.
POSTS = [
    ("new-year-website-cleanup", "New Year Website Cleanup: 5 Things to Fix, Delete, or Update in 30 Minutes",
     "2026-12-27", "Dec 27, 2026", "Five quick fixes that stop your website from looking stuck in last year."),
    ("your-first-january-post", "Your First January Post: What to Say When Business Slows Down",
     "2026-12-23", "Dec 23, 2026", "What to post first in January, plus four more quick ideas."),
    ("turn-your-busy-december-into-january-posts", "Turn Your Busy December Into January Posts",
     "2026-12-21", "Dec 21, 2026", "How the photos already on your phone can fill two weeks of posts."),
    ("what-to-post-between-christmas-and-new-year", "What to Post Between Christmas and New Year",
     "2026-12-17", "Dec 17, 2026", "Five simple posts for the quiet week when customers are home and scrolling."),
    ("what-does-ai-say-about-your-business", "What Does AI Say About Your Business?",
     "2026-12-17", "Dec 17, 2026", "How to check what AI tools tell customers about you, and fix what is wrong."),
    ("the-15-minute-weekly-social-media-routine-for-busy-owners", "The 15-Minute Weekly Social Media Routine for Busy Owners",
     "2026-12-17", "Dec 17, 2026", "A weekly routine for three posts in one short sitting."),
]

NAV = [("/services/", "Services"), ("/blog/", "Blog"), ("/contact/", "Contact")]
BRAND = '<span class="brand-ec">EC</span> <span class="brand-name">Digital Marketing</span>'
CURRENT = ' aria-current="page"'


def page(path, title, description, main, current="", extra_head=""):
    """Returns (whole page, body only). The body alone is reused by preview.html."""
    nav = "".join(f'<a href="{h}"{CURRENT if h == current else ""}>{t}</a>' for h, t in NAV)
    foot_nav = "".join(f'<li><a href="{h}">{t}</a></li>' for h, t in [("/", "Home")] + NAV)
    body = f'''<a class="skip" href="#main">Skip to content</a>
<header class="top">
<div class="wrap bar">
<!-- Logo: when the logo file is in this folder, swap the two spans for <img src="/logo.jpg" alt="{NAME}" height="44"> -->
<a class="brand" href="/">{BRAND}</a>
<nav aria-label="Main">{nav}<a class="btn btn-sky btn-sm" href="/contact/#audit">Free audit</a></nav>
</div>
</header>
<main id="main">
{main}
</main>
<footer class="foot">
<div class="wrap foot-grid">
<div><p class="brand">{BRAND}</p><p class="tag">Your partner in digital and social marketing.</p></div>
<div><h2>Contact</h2><ul>
<li><a href="tel:{TEL}">{PHONE}</a> <small>call or text</small></li>
<li><a href="mailto:{EMAIL}">{EMAIL}</a></li>
<li><a href="{FACEBOOK}">Facebook</a></li>
</ul></div>
<div><h2>Pages</h2><ul>{foot_nav}</ul></div>
</div>
<div class="wrap foot-end"><p>© <span data-year>2026</span> {NAME}. All rights reserved.</p></div>
</footer>'''
    head = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(description)}">
<!-- DRAFT: remove the next line when the site goes live -->
<meta name="robots" content="noindex">
<meta name="theme-color" content="#0a1020">
<meta property="og:type" content="website">
<meta property="og:site_name" content="{NAME}">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(description)}">
<meta property="og:url" content="{DOMAIN}{path}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Source+Code+Pro:wght@500;700&amp;display=swap">
<link rel="stylesheet" href="/styles.css">
<script src="/script.js" defer></script>{extra_head}
</head>
<body>
'''
    return head + body + "\n</body>\n</html>\n", body


def todo(inner):
    return f'<div class="todo"><p class="todo-tag">For Elías to fill in</p>{inner}</div>'


def audit_band():
    return f'''<section class="audit"><div class="wrap audit-in">
<div><p class="eyebrow on-dark">Free audit</p><h2>From scrolls to sales. <span>Start with a free audit.</span></h2>
<p>We look at your social media, your Google profile and your website, then show you what is helping and what is costing you customers. No cost and no obligation. We take a few local businesses each month.</p></div>
<div class="actions"><a class="btn btn-sky" href="/contact/#audit">Ask for a free audit</a><a class="btn btn-ghost" href="tel:{TEL}">Call or text {PHONE}</a></div>
</div></section>'''


def audit_offer():
    """The home page offers two actions over the host's outstretched hands."""
    return f'''<section class="audit offer" id="free-audit" aria-labelledby="offer-title">
<div class="wrap offer-intro">
<h2 id="offer-title">From scrolls <span>to sales.</span></h2>
<p>We’ll review your website, Google Business Profile and social media for free.
You’ll see what’s working and what to fix first.</p>
</div>
<div class="offer-scene">
<img class="offer-host" alt="" src="/flight-officer.webp" width="1250" height="625" decoding="async">
<a class="offer-link request" href="/contact/#audit">
<span class="offer-label">
<svg aria-hidden="true" width="32" height="32" viewBox="0 0 32 32" stroke="currentColor" stroke-width="1.9" fill="none" stroke-linejoin="round" stroke-linecap="round">
<path d="M18 27H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12l6 6v4M18 3v7h7M10 20v-4m4 2v-6"/>
<circle cx="22" cy="21" r="5.5"/><path d="m26 25 4 4"/>
</svg>
<span>Get a free audit</span></span></a>
<a class="offer-link dial-phone" href="tel:{TEL}">
<span class="offer-label">{icon("phone")}<span>Call <b>{PHONE.replace("-", "&#8209;")}</b></span></span></a>
<button class="host-motion" type="button" hidden aria-label="Pause alien animation">
<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>
</button>
</div>
</section>'''


def post_card(post, tag):
    slug, title, iso, shown, summary = post
    return (f'<article class="card post"><p class="date"><time datetime="{iso}">{shown}</time></p>'
            f'<{tag}><a href="/{slug}/">{e(title)}</a></{tag}><p>{e(summary)}</p></article>')


def service_reel():
    """Keep every service and deep link available without the interactive reel."""
    details = []
    for item in SERVICES:
        title = e(item["title"])
        details.append(f'''<article data-icon="{item["icon"]}" id="detail-{item["id"]}">
<h3>{icon(item["icon"])}{title}</h3>
<p>{e(item["short"])}</p>
<a class="textlink" href="/services/#{item["id"]}" aria-label="View service: {title}">View service {ARROW}</a>
</article>''')
    return f'''<section id="services" class="band star-services" aria-labelledby="services-heading">
<div class="wrap">
<div class="service-heading">
<div><p class="eyebrow on-dark">Services</p>
<h2 id="services-heading">Digital marketing, <span class="hl">made simple.</span></h2></div>
<a class="textlink" href="/services/">See all services {ARROW}</a>
</div>
<div class="service-browser">
<div class="selector" hidden>
<div class="reel" role="group" aria-label="Choose a service" aria-describedby="reel-hint"></div>
<div class="dial">
<button type="button" aria-label="Previous service"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m5 15 7-7 7 7"/></svg></button>
<span aria-hidden="true"></span>
<button type="button" aria-label="Next service"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m5 9 7 7 7-7"/></svg></button>
</div>
<p id="reel-hint">Scroll or select a service</p>
</div>
<div class="service-display">
<canvas class="projection" width="960" height="440" hidden aria-hidden="true"></canvas>
<div class="service-details">{"".join(details)}</div>
</div>
</div>
</div>
</section>'''


def home():
    stops = [
        ("Get seen", "Show up where customers look: search, maps and social media.",
         '<path d="M2 12Q12 -4 22 12Q12 28 2 12Z"/><circle cx="12" cy="12" r="3.5"/>'),
        ("Get engaged", "Give people a reason to follow, reply and come back.",
         '<path d="M3 4h14v11H8l-5 4zM8 8h5M8 11h3M20 9h2v11l-4-2h-7"/>'),
        ("Get results", "Turn that attention into calls, messages and sales you can count.",
         '<path d="M4 20v-4m6 4v-8m6 8V9m5 11V5M3 12l6-6 4 1 6-5"/>'),
    ]
    panels, controls = [], []
    for i, (label, caption, symbol) in enumerate(stops, 1):
        panels.append(f'''<li id="stop-{i}">
<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">{symbol}</svg>
<span class="num" aria-hidden="true">0{i} <span>/ 03</span></span>
<h2>{label}</h2><p>{caption}</p></li>''')
        controls.append(f'<button type="button" aria-controls="stop-{i}"><span>0{i}</span> {label}<i></i></button>')
    return f'''<section class="hero" aria-label="Digital marketing">
<canvas class="tunnel" hidden aria-hidden="true"></canvas>
<div class="wrap flight-title">
<h1>Grow your business<br>in the <span class="hl">digital world.</span></h1>
<p class="lede">Social media, websites and search marketing for Chicago small businesses.</p>
</div>
<ol class="trio">{"".join(panels)}</ol>
<div class="flight-controls" hidden role="group" aria-label="Flight controls">
<button type="button" class="playback" aria-label="Pause flight">
<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>
</button>
{"".join(controls)}
</div>
<div class="actions"><a class="btn btn-sky" href="/contact/#audit">Get a free audit</a><a class="call" href="tel:{TEL}">{icon("phone")} Call or text {PHONE}</a></div>
</section>
<div class="star-stage">
<canvas class="orbit" aria-hidden="true" hidden></canvas>
{service_reel()}
{audit_offer()}
</div>
<section class="profile" id="about" aria-labelledby="profile-name"><div class="wrap">
<div class="profile-heading">
<p class="eyebrow on-dark">Behind EC Digital Marketing</p>
<h2 id="profile-name">Meet <span class="hl">Elías J. Carrazco</span></h2>
</div>
<div class="portraits" role="img" aria-label="Three stylized portraits of Elías, working at sunset in Chicago, framed by stars and wearing his turquoise bow tie.">
<span class="sunset"></span><span class="galaxy"></span><span class="tunnel-lights"></span>
</div>
<a class="textlink" href="/contact/">Talk to Elías {ARROW}</a>
</div></section>
<div class="vortex" id="vortex" hidden>
<canvas aria-hidden="true"></canvas>
<button type="button" hidden aria-label="Pause vortex">
<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>
</button>
</div>'''


def services():
    chips = "".join(f'<li><a href="#{s["id"]}">{e(s["title"])}</a></li>' for s in SERVICES)
    out = [f'''<section class="page-hero"><div class="wrap">
<p class="eyebrow on-dark">Services</p><h1>Digital marketing services</h1>
<p class="lede">What a small business needs to get found, look good and keep customers coming back.</p>
<ul class="chips" aria-label="Jump to a service">{chips}</ul>
</div></section>''']
    for n, (group, heading) in enumerate(GROUPS):
        items = ""
        for s in (s for s in SERVICES if s["group"] == group):
            points = "".join(f"<li>{e(x)}</li>" for x in s["points"])
            label = e(s.get("label", "What’s included"))
            items += (f'<article class="svc-full" id="{s["id"]}"><span class="ico">{icon(s["icon"])}</span><h3>{e(s["title"])}</h3>'
                      f'<p>{e(s["long"])}</p><p class="list-label">{label}</p><ul class="ticks">{points}</ul>'
                      f'<a class="textlink" href="/contact/">Ask about {e(s["ask"])} {ARROW}</a></article>')
        tint = "" if n % 2 else " paper"
        out.append(f'<section class="band{tint}"><div class="wrap"><p class="eyebrow">{e(group)}</p><h2>{e(heading)}</h2>'
                   f'<div class="grid g2">{items}</div></div></section>')
    out.append(audit_band())
    return "\n".join(out)


def blog():
    posts = "".join(post_card(p, "h2") for p in POSTS)
    return f'''<section class="page-hero"><div class="wrap">
<h1>Blog</h1>
<p class="lede">Short, practical posts for small business owners. Most take a minute to read.</p>
</div></section>
<section class="band paper"><div class="wrap">
<div class="grid g2 flush">{posts}</div>
</div></section>
{audit_band()}'''


def post(p):
    slug, title, iso, shown, summary = p
    slot = todo('<p>Paste this post’s text here. It moves over from the current site as it is.</p>'
                f'<p><a href="{DOMAIN}/{slug}">Open the post on the current site</a></p>')
    return f'''<section class="page-hero"><div class="wrap narrow">
<p class="eyebrow on-dark"><a href="/blog/">Blog</a></p><h1>{e(title)}</h1>
<p class="meta"><time datetime="{iso}">{shown}</time> · 1 min read</p>
</div></section>
<section class="band"><div class="wrap narrow">
<article class="prose"><p class="dek">{e(summary)}</p>{slot}</article>
<p class="more"><a class="textlink" href="/blog/">All posts {ARROW}</a></p>
</div></section>
{audit_band()}'''


def reach(href, ico, strong, small):
    return f'<li><a href="{href}"><span class="ico">{icon(ico)}</span><span><b>{strong}</b><small>{small}</small></span></a></li>'


def contact():
    ways = (reach(f"tel:{TEL}", "phone", f"Call {PHONE}", "Tap to call from your phone")
            + reach(f"sms:{TEL}", "text", f"Text {PHONE}", "Send a text message")
            + reach(f"mailto:{EMAIL}", "mail", "Email", EMAIL)
            + reach(FACEBOOK, "facebook", "Facebook", "Message us on our Facebook page"))
    checks = "".join(f'<article class="card"><span class="ico">{icon(i)}</span><h3>{t}</h3><p>{x}</p></article>' for i, t, x in [
        ("social", "Your social media", "What your profiles and posts say about you today."),
        ("seo", "Your Google profile", "Whether your hours, services and details are right."),
        ("web", "Your website", "What helps visitors reach you, and what gets in the way."),
    ])
    return f'''<section class="page-hero"><div class="wrap">
<h1>Contact</h1>
<p class="lede">Call, text or email. Tell us about your business and what you want more of.</p>
</div></section>
<section class="band" id="audit"><div class="wrap split">
<div><h2>Reach us directly</h2><ul class="reach">{ways}</ul></div>
<div><h2>Send a message</h2>
<form class="form" data-mail="{EMAIL}" action="mailto:{EMAIL}" method="post" enctype="text/plain">
<label for="name">Your name</label><input id="name" name="name" autocomplete="name" required>
<label for="business">Business name or website <span class="opt">(optional)</span></label><input id="business" name="business" autocomplete="organization">
<label for="message">How can we help?</label><textarea id="message" name="message" rows="5" required></textarea>
<label class="check"><input type="checkbox" name="audit" value="yes"> I’d like the free audit</label>
<button class="btn btn-blue" type="submit">Send by email</button>
<p class="hint">This opens your email app with your message filled in.</p>
</form></div>
</div></section>
<section class="band paper"><div class="wrap">
<p class="eyebrow">Free audit</p><h2>What the free audit covers.</h2>
<p class="intro">We look at three things, then show you what is helping and what is costing you customers. No cost and no obligation. We take a few local businesses each month.</p>
<div class="grid g3">{checks}</div>
</div></section>'''


LD = json.dumps({"@context": "https://schema.org", "@type": "Organization", "name": NAME, "url": DOMAIN + "/",
                 "email": EMAIL, "telephone": TEL, "sameAs": [FACEBOOK]})
PAGES = {
    "/": page("/", f"{NAME} | Social Media, Websites and SEO for Small Businesses",
              "Social media, websites and search marketing for Chicago small businesses. Ask for a free audit of your "
              "social media, Google profile and website.",
              home(), extra_head=f'\n<script defer src="/flight.js"></script>\n<script defer src="/services.js"></script>\n<script defer src="/officer.js"></script>\n<script defer src="/vortex.js"></script>\n<script type="application/ld+json">{LD}</script>'),
    "/services/": page("/services/", f"Digital Marketing Services | {NAME}",
                       "Social media, content, SEO, websites, logos, business cards, custom apps and AI tools for small businesses.",
                       services(), "/services/"),
    "/blog/": page("/blog/", f"Blog | {NAME}", "Short, practical marketing posts for small business owners.", blog(), "/blog/"),
    "/contact/": page("/contact/", f"Contact | {NAME}",
                      f"Call or text {PHONE}, or send an email, to ask about digital marketing or a free audit.",
                      contact(), "/contact/"),
}
for p in POSTS:
    PAGES[f"/{p[0]}/"] = page(f"/{p[0]}/", f"{p[1]} | {NAME}", p[4], post(p), "/blog/")

for path, (whole, _) in PAGES.items():
    out = SITE / path.strip("/") / "index.html"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(whole, encoding="utf-8")
urls = "".join(f"<url><loc>{DOMAIN}{path}</loc></url>\n" for path in PAGES)
(SITE / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n'
                                  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls + "</urlset>\n",
                                  encoding="utf-8")
(SITE / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {DOMAIN}/sitemap.xml\n", encoding="utf-8")

# The preview: every page in one file, for looking at the design without hosting the site.
SECTIONS = "".join(f'<div data-page="{path}" hidden>{body}</div>\n' for path, (_, body) in PAGES.items())
# Keep the preview portable, including when opened directly from disk.
officer = base64.b64encode((SITE / "flight-officer.webp").read_bytes()).decode("ascii")
SECTIONS = SECTIONS.replace('src="/flight-officer.webp"', f'src="data:image/webp;base64,{officer}"')
PREVIEW_JS = '''
var pages={};document.querySelectorAll("[data-page]").forEach(function(p){pages[p.dataset.page]=p});
function show(path,hash){var t=pages[path]||pages["/"];Object.keys(pages).forEach(function(k){pages[k].hidden=pages[k]!==t});
 var el=hash&&t.querySelector(hash);if(el)el.scrollIntoView();else scrollTo(0,0);
 var box=t.querySelector("[name=audit]");if(box&&hash==="#audit")box.checked=true}
document.addEventListener("click",function(ev){var a=ev.target.closest("a");if(!a)return;var h=a.getAttribute("href")||"";
 if(h.charAt(0)==="/"){ev.preventDefault();var i=h.indexOf("#");show(i<0?h:h.slice(0,i),i<0?"":h.slice(i))}
 else if(h.charAt(0)==="#"&&h.length>1){var cur=Object.keys(pages).map(function(k){return pages[k]}).filter(function(p){return !p.hidden})[0];
  var el=cur&&cur.querySelector(h);if(el){ev.preventDefault();el.scrollIntoView()}}});
show("/","");
'''
CSS = (SITE / "styles.css").read_text(encoding="utf-8")
portraits = base64.b64encode((SITE / "elias.webp").read_bytes()).decode("ascii")
CSS = CSS.replace('url("/elias.webp")', f'url("data:image/webp;base64,{portraits}")')
JS = (SITE / "script.js").read_text(encoding="utf-8")
FLIGHT = (SITE / "flight.js").read_text(encoding="utf-8")
REEL = (SITE / "services.js").read_text(encoding="utf-8")
OFFICER = (SITE / "officer.js").read_text(encoding="utf-8")
VORTEX = (SITE / "vortex.js").read_text(encoding="utf-8")
PREVIEW = "\n".join([
    '<!doctype html>', '<html lang="en">', '<head>', '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">', '<meta name="robots" content="noindex">',
    f'<title>Preview: {NAME}</title>',
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Source+Code+Pro:wght@500;700&amp;display=swap">',
    '<style>', CSS,
    '.pv{margin:0;padding:5px 12px;background:#142743;color:#cfeaff;text-align:center;font:500 .8125rem system-ui,sans-serif}',
    '</style>', '</head>', '<body>', f'<p class="pv">Preview of the new {NAME} site. Not live.</p>',
    SECTIONS + '<script>', JS, PREVIEW_JS, FLIGHT, REEL, OFFICER, VORTEX + '</script>', '</body>', '</html>', ''])
# GitHub Pages serves docs/ and nothing else, so the preview has a link that opens in a browser.
DOCS = ROOT / "docs"
DOCS.mkdir(exist_ok=True)
(DOCS / "index.html").write_text(PREVIEW, encoding="utf-8")
(DOCS / ".nojekyll").write_text("", encoding="utf-8")
print(f"{len(PAGES)} pages written to site/, plus sitemap.xml, robots.txt and the preview in docs/index.html")
