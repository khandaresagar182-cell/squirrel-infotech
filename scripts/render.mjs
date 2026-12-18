// Regenerate the six static routes with: node scripts/render.mjs
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { acorn, vignette } from './woodland.mjs';
import { studioScene, motionSwitch } from './studio-scene.mjs';

const base = new URL('../', import.meta.url);
const art = '/assets/studio/';
const register = 'https://forms.gle/r8dRMebCtSw9pCMn8';
const email = 'squirrelsinfotechsatara@gmail.com';
const nav = [['/', 'Home'], ['/about-us', 'About us'], ['/services', 'Services'], ['/faqs', 'FAQs'], ['/gallery', 'Gallery'], ['/contact', 'Contact']];
const logos = ['HCL', 'Capgemini', 'Infosys', 'Accenture', 'Wipro', 'Tata Consultancy Services', 'Barclays', 'IBM', 'Sybase', 'KPIT', 'one.com', 'Xplore'];
const services = [
  ['Software development', 'Web development', 'Websites and web applications built for the people who use them.', 'web_dev'],
  ['Data & intelligence', 'AI & machine learning', 'Models and automation that turn business data into practical tools.', 'ai_ml'],
  ['Hardware & systems', 'Embedded systems', 'Programming and development for devices where hardware meets software.', 'embedded_systems'],
  ['Software development', 'Full stack development', 'Build the frontend, backend and data layer of a complete application.', 'full_stack'],
  ['Training', 'IT & corporate training', 'Technical training programs for individuals and organizations.', 'it_training'],
  ['Quality assurance', 'Software testing', 'Test applications for quality and reliability throughout development.', 'software-testing'],
  ['Training', 'Workshops & seminars', 'Explore technologies together in interactive technical sessions.', 'workshop'],
  ['Mobile development', 'Android app development', 'Custom Android applications for different industries.', 'android-dev'],
  ['Advisory', 'IT consultancy', 'Technical consultation for businesses of all sizes.', 'consultancy'],
  ['Engineering', 'Project development', 'Develop a project end to end with milestones and progress reviews.', 'project-dev'],
  ['Training', 'Internships', 'Industry-focused work experience for students and professionals.', 'internship'],
  ['Software development', 'Desktop applications', 'Custom applications for Windows, macOS and Linux.', 'desktop-dev']
];
const method = [
  ['Online & offline classes', 'Attend sessions online across India or join us in Satara. Discuss the work with industry practitioners.'],
  ['One-to-one mentorship', 'Review assignments, discuss progress and get individual feedback from an experienced mentor.'],
  ['End-to-end projects', 'Plan milestones, build a working project and follow it through to completion.'],
  ['Time for questions', 'Bring problems from your assignments to your mentor and work through the parts that need another look.'],
  ['Certification', 'Complete your program with a certificate and a finished project to share.']
];
const faqs = [
  ['General', [['What is software engineering?', 'Software engineering applies engineering principles to the design, development and maintenance of software.'], ['What are the phases of the software development life cycle?', 'Requirements gathering, design, implementation, testing, deployment and maintenance.']]],
  ['Courses', [['What programming languages will I learn?', 'Depending on the syllabus, students learn C, C++, Java, Python or JavaScript.'], ['Are data structures and algorithms covered?', 'Data structures and algorithms are core topics in academic software courses. Contact the team for the syllabus of a specific program.']]],
  ['Exams & evaluation', [['How are students evaluated?', 'Evaluation can include assignments, quizzes, mid-term and final exams, and project submissions.'], ['Are there coding assessments?', 'Practical coding assessments are commonly used to evaluate problem-solving skills.']]],
  ['Placements', [['Are placement opportunities available?', 'Many academic institutions work with companies on placement drives. Ask the training team about opportunities for your program.'], ['Which companies usually visit for recruitment?', 'Recruiters vary by institute. Examples include Infosys, TCS, Wipro, Capgemini and startups.']]]
];
const brand = `<a href="/" class="brand" aria-label="Squirrel’s Infotech home"><img src="${art}mark.webp" alt="" width="31" height="46"><span>Squirrel’s<span class="brand-sub">INFOTECH</span></span></a>`;
const button = (href, text, style = '') => `<a class="button ${style}" href="${href}"${href === register ? ' target="_blank" rel="noopener"' : ''}>${text}</a>`;
const eyebrow = text => `<div class="eyebrow">${acorn}${text}</div>`;
function header(active) {
  return `<a class="skip" href="#main">Skip to content</a><header class="site-head"><div class="wrap mast">${brand}
    <nav class="nav" id="navigation" aria-label="Main navigation">${nav.map(([url,name])=>`<a href="${url}"${active===url?' aria-current="page"':''}>${name}</a>`).join('')}</nav>
    <div class="head-actions">${button(register, 'Register now', 'head-register')}<button class="menu-button" aria-expanded="false" aria-controls="navigation" aria-label="Open navigation"><span></span><span></span></button></div></div></header>`;
}
const footer = `<footer><div class="wrap foot-main">${brand}<nav aria-label="Footer navigation">${nav.slice(1).map(([url,label])=>`<a href="${url}">${label}</a>`).join('')}</nav><a href="tel:+918830290575">+91 88302 90575</a></div><div class="wrap foot-end"><span>© Squirrel’s Infotech, Satara</span><a href="mailto:${email}">${email}</a></div></footer>`;
// A sitting rig (tail layer behind the foraging body) plus the bounding drawing that site.mjs
// cuts to when the squirrel bolts. The mover carries the run path, the face flips direction.
const still = (name, className) => `<img class="${className}" src="${art}${name}.webp" alt="" loading="lazy" decoding="async" width="346" height="350">`;
const calloutSquirrel = `<div class="callout-squirrel" data-pose="sit" aria-hidden="true"><div class="cs-mover"><div class="cs-face">` +
  `<div class="cs-sit"><div class="cs-look">${still('squirrel-tail', 'cs-tail')}${still('squirrel-foraging', 'cs-body')}</div></div>` +
  `<div class="cs-run"><div class="cs-gait"><img src="${art}squirrel-bound.webp" alt="" loading="lazy" decoding="async" width="360" height="197"></div></div>` +
  `</div></div></div>`;
const callout = `<section class="callout"><div class="wrap"><div>${eyebrow('Talk to the team')}<h2>Where would you like to start?</h2></div>${calloutSquirrel}${button('/contact','Get in touch','dark')}</div></section>`;
function alumni() {
  return `<section class="alumni" aria-label="Alumni network"><div class="wrap alumni-inner"><h2>Alumni<br>network<span>.</span></h2><div class="logo-rail" tabindex="0" aria-label="Companies in the alumni network">${logos.map((name,i)=>`<img src="${art}alumni-${i+1}.webp" alt="${name}" loading="lazy" width="116" height="38">`).join('')}</div><button class="rail-next" aria-label="Show more alumni companies">›</button></div></section>`;
}
function serviceCard([category,title,desc,image], featured) {
  const plate = {web_dev:'web', ai_ml:'data', embedded_systems:'systems'}[image];
  const picture = plate ? `<div class="card-image engraved"><img loading="lazy" src="${art}plate-${plate}.webp" alt="" width="510" height="510"></div>` :
    `<div class="card-image"><img loading="lazy" src="${art}${image}.webp" alt="" width="640" height="375"></div>`;
  const body = picture + `<div class="card-copy"><span class="mono">${category}</span><h3>${title}</h3><p>${desc}</p></div>`;
  return featured ? `<a class="service-card reveal" href="/services#${image}">${body}</a>` : `<article class="service-card reveal" id="${image}">${body}</article>`;
}
function home() {
  return `<section class="hero" aria-labelledby="hero-title">${studioScene}<div class="wrap hero-layout"><div class="hero-copy">${eyebrow('Software development & IT training')}<h1 id="hero-title"><span>Squirrel’s</span> <em>Infotech.</em></h1>
    <p>We build web and mobile apps for businesses. Our mentors help students build their own through hands-on projects in Satara and online.</p>
    <div class="hero-actions">${button('/services','Explore services','orange')}<a class="text-link" href="/about-us">About the company</a></div>
    <ul class="task-cards" aria-label="Project activity">
      <li><span>Lab running</span>Full-stack project</li>
      <li><span>Build passed</span>Android app</li>
      <li><span>Deployed</span>Student portfolio</li>
    </ul>
    </div></div>${motionSwitch}</section>
    ${alumni()}
    <section class="section wrap"><div class="section-heading reveal"><div>${eyebrow('Our services')}<h2>Explore the disciplines<span>.</span></h2></div><a class="text-link" href="/services">View all 12 services</a></div>
    <div class="cards">${services.slice(0,3).map(s=>serviceCard(s,true)).join('')}</div></section>
    <section class="method"><div class="wrap split section"><div>${eyebrow('The learning experience')}<h2>Inside the<br><em>classroom.</em></h2><p>Students, faculty mentors and industry professionals work together through each stage of a project.</p>${button('/about-us','Meet the institute','dark')}</div><div class="details-list">${method.map(([q,a],i)=>`<details${i===0?' open':''}><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></div></section>${callout}`;
}
function title(label, heading, desc, scene) {
  return `<div class="title-band">${vignette(scene)}<div class="wrap">${eyebrow(label)}<h1>${heading}<span>.</span></h1><p>${desc}</p></div></div>`;
}
function servicePage() {
  return title('What we do','Our services','Explore training, software development and technical services for students, professionals and organizations.', 'services') + `<section class="wrap section cards directory" aria-label="Service directory">${services.map(s=>serviceCard(s,false)).join('')}</section>` + callout;
}
function about() {
  return title('The institute','About us','Squirrel’s Infotech connects academic learning with structured internships, development courses and hands-on project work.', 'about') +
  `<section class="wrap section split"><div>${eyebrow('Satara, Maharashtra')}<h2>Built around<br><em>practice.</em></h2><p>Our programs bring students, graduates and early-career professionals together with faculty and industry mentors. The aim is practical experience, stronger technical skills and a project to take forward.</p></div>
  <video class="feature-video portrait" controls preload="none" playsinline width="720" height="1280" poster="${art}office-tour-poster.webp" aria-label="A walk through the Squirrel’s Infotech office in Satara"><source src="${art}office-tour.mp4" type="video/mp4"></video></section>
  <section class="method"><div class="wrap section"><h2>How we teach<span>.</span></h2><div class="text-grid"><article><h3>Our vision</h3><p>Bridge the gap between academic knowledge and industry expectations through real projects and certification.</p></article><article><h3>Our mission</h3><p>Make industry-relevant internships and technical training accessible to aspiring IT professionals.</p></article><article><h3>Our people</h3><p>Developers, trainers, data scientists and project managers bring their working experience into the classroom.</p></article></div></div></section>
  <section class="wrap section"><h2>Achievements & acknowledgments<span>.</span></h2><div class="text-grid"><article><h3>Best Innovation Award</h3><p>Recognized for work in eco-friendly technologies.</p></article><article><h3>Top Performer 2024</h3><p>Awarded for consistent excellence in project delivery.</p></article></div></section>
  <section class="method"><div class="wrap section"><h2>Testimonials<span>.</span></h2><div class="text-grid"><article><h3>Shubham Jadhav</h3><p>Shubham brings a decade of experience in product innovation and digital transformation. As the CEO, he leads Duccy's strategic vision and technology initiatives.</p></article><article><h3>Neha Lad</h3><p>Neha specializes in operational excellence and customer experience. She oversees the day-to-day operations and ensures seamless service delivery at Duccy.</p></article><article><h3>Rohan Mehta</h3><p>Rohan is the creative force behind Duccy's brand. With a strong background in marketing and partnerships, he drives brand growth and outreach.</p></article></div></div></section>` + callout;
}
function gallery() {
  const captions = ['Students working through a lab assignment','A practical session in the computer lab','Classroom workstations in use','The Satara computer lab','Inside the development classroom','A group working on projects'];
  const photos=['class-2','class-3','class-4','lab-1','lab-2','class-1'];
  return title('On campus','Gallery','A look inside the classrooms and computer labs at Squirrel’s Infotech.', 'gallery') +
  `<section class="wrap section gallery" aria-label="Campus gallery"><figure class="gallery-video"><video controls muted playsinline preload="none" poster="${art}lab-1.webp" aria-label="Squirrel’s Infotech campus film" src="/assets/vedio/squirrel_vdo.mp4"></video><figcaption>Campus film</figcaption></figure>${photos.map((p,i)=>`<figure class="reveal"><img src="${art}${p}.webp" alt="${captions[i]}" loading="lazy" width="800" height="600"><figcaption>${captions[i]}</figcaption></figure>`).join('')}</section>` + callout;
}
function questions() {
  return title('Student guide','Frequently asked questions','Find answers about courses, assessment and placement opportunities.', 'guide') + `<section class="wrap section faq-groups">${faqs.map(([category,items])=>`<div class="faq-row"><h2>${category}</h2><div class="details-list">${items.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></div>`).join('')}</section>` + callout;
}
function contact() {
  return title('Satara, Maharashtra','Get in touch','Talk to the team about a course, an internship or a development project.', 'contact') +
  `<section class="wrap section split contact"><div><h2>Visit or call<span>.</span></h2><address>Near Mayra Hospital,<br>Bombay Restaurant, Satara.</address>
  <details class="map"><summary>View location on map</summary><iframe title="Map showing Squirrel’s Infotech, Satara" loading="lazy" allowfullscreen data-src="https://maps.google.com/maps?q=Squirrel%E2%80%99s%20Infotech%2C%20Near%20Mayra%20Hospital%2C%20Bombay%20Restaurant%2C%20Satara&amp;z=14&amp;output=embed"></iframe><a href="https://www.google.com/maps/search/?api=1&amp;query=Squirrels+Infotech+Near+Mayra+Hospital+Satara" target="_blank" rel="noopener">Open full map</a></details>
  <h3>Student enquiries</h3><a href="tel:+918830290575">+91 88302 90575</a><br><a href="tel:+919881940850">+91 98819 40850</a><h3>Corporate enquiries</h3><a href="tel:+918830290575">+91 88302 90575</a><br><a href="mailto:${email}">${email}</a></div>
  <form id="enquiry" action="mailto:${email}" method="post" enctype="text/plain"><h2>Send an enquiry</h2><p>Prepare your message here, then send it from your email app.</p><label>Your name<input name="name" autocomplete="name" required></label><div class="fields"><label>Email address<input name="email" type="email" autocomplete="email" required></label><label>Phone number<input name="phone" type="tel" autocomplete="tel" required></label></div><label>Message<textarea rows="4" name="message" required></textarea></label><button class="button dark" type="submit">Open email draft</button><p role="status" id="form-status"></p></form></section>`;
}
const pages = [home,about,servicePage,questions,gallery,contact];
for (const [index,[url,name]] of nav.entries()) {
  const path = fileURLToPath(new URL(url.slice(1)+(index?'/':'')+'index.html',base));
  mkdirSync(dirname(path),{recursive:true});
  writeFileSync(path,`<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#191a18"><meta name="description" content="Hands-on IT training, internships and development services at Squirrel’s Infotech in Satara and online.">
<title>${index?name+' | ':''}Squirrel’s Infotech</title><link rel="icon" href="/assets/studio/icon.png"><link rel="manifest" href="/manifest.json">
<link rel="preload" as="font" type="font/woff2" href="/assets/studio/nunito-sans-latin.woff2" crossorigin>
<link rel="stylesheet" href="/static/studio/site.css"><script type="module" src="/static/studio/site.mjs"></script>
</head><body>${header(url)}<main id="main" tabindex="-1">${pages[index]()}</main>${footer}</body></html>\n`);
}

const files = {'main.css':'/static/studio/site.css', 'main.js':'/static/studio/site.mjs'};
for (const dir of ['static/studio', 'assets/studio']) {
  for (const name of readdirSync(new URL(dir + '/',base))) {
    const path = dir + '/' + name;
    files[path] = '/' + path;
  }
}
for (const [url] of nav) {
  const path = url === '/' ? 'index.html' : url.slice(1) + '/index.html';
  files[path] = '/' + path;
}
writeFileSync(new URL('asset-manifest.json',base),JSON.stringify({
  files, entrypoints: ['static/studio/site.css', 'static/studio/site.mjs']
},null,2)+'\n');
