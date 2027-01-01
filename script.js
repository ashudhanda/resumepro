// EmailJS loads from a CDN; if that request fails the global is missing
// and the whole builder must still work, so only init when it exists.
// A partial load (global present, methods missing) must not throw either,
// and neither may init itself — an exception here would kill the whole
// script, builder included, before a single handler is registered.
if (typeof emailjs !== "undefined" && typeof emailjs.init === "function") {
try {
emailjs.init("lnX5w0H-myhX7si_r");
} catch (e) {
// Contact sending will report the service as unavailable; the
// builder, preview and PDF download do not depend on EmailJS.
}
}

// Preview nodes are written on every keystroke, so look them up
// once instead of querying the DOM ten times per input event.
const preview={
name:document.getElementById("resume-name"),
role:document.getElementById("resume-role"),
contact:document.getElementById("resume-contact"),
about:document.getElementById("resume-about"),
edu:document.getElementById("resume-edu"),
exp:document.getElementById("resume-exp"),
skills:document.getElementById("resume-skills")
};

// The builder fields are read on every keystroke too, so cache them
// alongside the preview nodes instead of querying the DOM each time.
const fields={
name:document.getElementById("name"),
role:document.getElementById("role"),
email:document.getElementById("email"),
phone:document.getElementById("phone"),
location:document.getElementById("location"),
about:document.getElementById("aboutme"),
edu:document.getElementById("edu"),
exp:document.getElementById("exp"),
skills:document.getElementById("skills")
};

const inputs = document.querySelectorAll(".form-box input,.form-box textarea");

inputs.forEach(input=>{
input.addEventListener("input",updateResume);
// Autofill and some restore paths fire "change" without "input" —
// the preview must follow those too, not just keystrokes.
input.addEventListener("change",updateResume);
});

// Keep the phone field digits-only so pasted text can't leave it in a
// state the 10-digit check will always reject.
const phoneInput=fields.phone;
if(phoneInput){
function cleanPhone(){
// Rewriting the value below would throw the caret to the end of the
// field, so remember how many digits sit before it and put it back
// after the same digit once the value is cleaned — editing a digit
// in the middle of the number must not teleport the caret.
const caret=phoneInput.selectionStart;
const digitsBeforeCaret=caret==null?null:phoneInput.value.slice(0,caret).replace(/\D/g,"").length;
// Pasted numbers often carry the country code ("+91 98765 43210",
// "0091 98765 43210") or a trunk zero ("09876543210") — sometimes
// both ("091 98765 43210", "+91 098765 43210", "0091 09876543210").
// Strip those prefixes
// before keeping the 10 digits the validator expects, instead of
// chopping the first 10 digits off the real number. The length
// checks matter: a genuine 10-digit number may itself start with
// "91", so the country code is only stripped when extra digits
// prove it is a prefix.
let digits=phoneInput.value.replace(/\D/g,"");
if(digits.length>10&&digits.startsWith("0091")) digits=digits.slice(4);
if(digits.length===13&&digits.startsWith("910")) digits=digits.slice(3);
if(digits.length===13&&digits.startsWith("091")) digits=digits.slice(1);
if(digits.length===12&&digits.startsWith("91")) digits=digits.slice(2);
if(digits.length===11&&digits.startsWith("0")) digits=digits.slice(1);
digits=digits.slice(0,10);
if(phoneInput.value!==digits){
phoneInput.value=digits;
if(digitsBeforeCaret!=null){
const pos=Math.min(digitsBeforeCaret,digits.length);
try{phoneInput.setSelectionRange(pos,pos);}catch(e){}
}
// updateResume already ran for this keystroke with the raw pasted
// value, so refresh the preview with the cleaned number instead of
// leaving the stale text there until the next keystroke.
updateResume();
}
}
// "change" as well as "input": an autofilled "+91 ..." number can
// arrive with only a change event, and it needs the same cleanup
// before validation sees it.
phoneInput.addEventListener("input",cleanPhone);
phoneInput.addEventListener("change",cleanPhone);
}

function updateResume(){

// A renamed or missing id must not throw on every keystroke and kill
// the whole live preview — bail out quietly instead.
if(Object.values(fields).some(el=>!el)||Object.values(preview).some(el=>!el)) return;

// Trim like validation does: a field holding only spaces must show
// the placeholder, not blank space, in the preview and printed PDF.
const name=fields.name.value.trim();
const role=fields.role.value.trim();
const email=fields.email.value.trim();
const phone=fields.phone.value.trim();
const location=fields.location.value.trim();
const about=fields.about.value.trim();
const edu=fields.edu.value.trim();
const exp=fields.exp.value.trim();
const skills=fields.skills.value.trim();

preview.name.textContent=name || "Your Name";
preview.role.textContent=role || "Your Role";
preview.contact.textContent=
(email || "Email")+" | "+
(phone || "Phone")+" | "+
(location || "Location");

preview.about.textContent=
about || "Your summary here.";

preview.edu.textContent=
edu || "Your education here.";

preview.exp.textContent=
exp || "Your experience here.";

const skillBox=preview.skills;
skillBox.innerHTML="";

if(skills.trim()==""){
skillBox.removeAttribute("role");
skillBox.textContent="Your skills here.";
}
else{
// Semicolons separate skills too — plenty of people type
// "HTML; CSS" out of habit, and it should not become one tag.
// "HTML" and "html" are the same skill — dedupe case-insensitively
// but keep the spelling the user typed first. Runs of inner spaces
// are collapsed first, so "Machine  Learning" and "Machine Learning"
// dedupe to one tag instead of showing twice. NFC normalisation
// does the same for accented names typed two ways ("Café" as one
// code point vs e + combining accent), which look identical on
// screen but compare as different strings.
const seenSkills=new Set();
const list=skills.split(/[,;]/).map(skill=>skill.trim().replace(/\s+/g," ").normalize("NFC")).filter(skill=>skill!=="").filter(skill=>{
const key=skill.toLowerCase();
if(seenSkills.has(key)) return false;
seenSkills.add(key);
return true;
});

if(list.length===0){
skillBox.removeAttribute("role");
skillBox.textContent="Your skills here.";
}
else{
// The tags are bare spans with no separator text between them, so a
// screen reader can run them together ("HTMLCSS"). List semantics
// make each skill its own item instead.
skillBox.setAttribute("role","list");
list.forEach(skill=>{
const span=document.createElement("span");
span.className="skill-tag";
span.setAttribute("role","listitem");
span.textContent=skill;
skillBox.appendChild(span);
});
}
}
}

// Browsers can restore or autofill field values without firing an
// input event (reload restore, some autofill paths), which would
// leave the preview on its placeholders until the first keystroke —
// sync once at load.
updateResume();

// Error messages live in the markup, but a display:none element
// referenced by aria-describedby still contributes its text to the
// field's accessible description — every valid field would be
// announced with "Name is required" forever. Park each message in a
// data slot at load and only put text in the span while its error is
// actually showing.
document.querySelectorAll(".error").forEach(function(el){
el.dataset.message=el.textContent;
el.textContent="";
});

function showError(id){
const el=document.getElementById(id);
if(!el) return;
if(el.dataset.message) el.textContent=el.dataset.message;
el.style.display="block";
}

function hideError(id){
const el=document.getElementById(id);
if(!el) return;
el.textContent="";
el.style.display="none";
}

function markRed(id){
const el=document.getElementById(id);
if(!el) return;
el.classList.add("input-error");
// The red border is colour-only; aria-invalid is what tells a screen
// reader the field itself failed, not just that an error text exists.
el.setAttribute("aria-invalid","true");
}

function markNormal(id){
const el=document.getElementById(id);
if(!el) return;
el.classList.remove("input-error");
el.removeAttribute("aria-invalid");
}

// Contact-form status is shown inline under the button instead of
// alert(): a popup steals focus and its text disappears, while an
// aria-live region is announced and stays readable.
function setContactStatus(message){
const el=document.getElementById("contact-status");
if(el) el.textContent=message;
}

// A "Message sent successfully!" (or failure) line left over from the
// last send reads as if it describes the message now being typed —
// clear it as soon as any contact field is edited again.
["c-name","c-email","c-message"].forEach(function(id){
const el=document.getElementById(id);
if(!el) return;
function clearStatus(){
const status=document.getElementById("contact-status");
if(status&&status.textContent!=="") status.textContent="";
}
el.addEventListener("input",clearStatus);
el.addEventListener("change",clearStatus);
});

function isValidEmail(value){
// Reject stray dots ("a..b@c.com", ".a@b.com", "a@b.com.") and any
// whitespace anywhere — a pasted tab or newline must not slip through.
if(/\s/.test(value)) return false;
if(value.includes("..") || value.includes(".@") || value.includes("@.") || value.startsWith(".") || value.endsWith(".")) return false;
// RFC 5321 caps a whole address at 254 characters and the part
// before the @ at 64; longer is undeliverable however tidy it looks.
if(value.length>254) return false;
const at=value.indexOf("@");
if(at<=0||at!==value.lastIndexOf("@")) return false;
if(at>64) return false;
// The part before the @ may only hold letters, digits and the usual
// punctuation — "a()@b.com" or "a,b@c.com" look tidy to the checks
// above but no mail server will accept them.
if(!/^[A-Za-z0-9!#$%&'*+\-/=?^_`{|}~.]+$/.test(value.slice(0,at))) return false;
// Domain labels are letters/digits with hyphens only inside, at most
// 63 characters each (the DNS label limit), and the ending is at
// least two letters (or a punycode "xn--" label). The old {2,}
// length check accepted "a@-b.com", "a@b-.com" and even an emoji
// ending, which counts as two UTF-16 code units.
const labels=value.slice(at+1).split(".");
if(labels.length<2) return false;
if(!labels.every(label=>label.length<=63&&/^[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?$/.test(label))) return false;
return /^(?:[A-Za-z]{2,}|xn--[A-Za-z0-9-]+)$/i.test(labels[labels.length-1]);
}

// First field that failed validation in the current submit attempt, so
// the form can move keyboard focus to it instead of leaving the user
// hunting for the error message.
let firstInvalidField=null;

function validateField(isValid,errorId,inputId){
if(!isValid){
showError(errorId);
markRed(inputId);
if(!firstInvalidField) firstInvalidField=inputId;
return false;
}
hideError(errorId);
markNormal(inputId);
return true;
}

// Errors otherwise only clear on the next submit, so a field the user
// has just fixed keeps its red border and error text while they type.
// Re-check a field as it is edited — but only while it is marked
// invalid, so nothing is flagged before the first submit attempt and
// the error stays visible until the value actually passes.
const fieldChecks={
name:["err-name",v=>v.trim()!==""],
role:["err-role",v=>v.trim()!==""],
email:["err-email",v=>isValidEmail(v.trim())],
phone:["err-phone",v=>/^\d{10}$/.test(v.trim())],
location:["err-location",v=>v.trim()!==""],
aboutme:["err-aboutme",v=>v.trim()!==""],
edu:["err-edu",v=>v.trim()!==""],
exp:["err-exp",v=>v.trim()!==""],
skills:["err-skills",v=>v.split(/[,;]/).some(skill=>skill.trim()!=="")],
"c-name":["err-c-name",v=>v.trim()!==""],
"c-email":["err-c-email",v=>isValidEmail(v.trim())],
"c-message":["err-c-msg",v=>v.trim()!==""]
};
Object.entries(fieldChecks).forEach(([inputId,[errorId,check]])=>{
const el=document.getElementById(inputId);
if(!el) return;
function recheck(){
if(el.getAttribute("aria-invalid")==="true"&&check(el.value)){
hideError(errorId);
markNormal(inputId);
}
}
el.addEventListener("input",recheck);
// Autofill can fix a flagged field with only a change event.
el.addEventListener("change",recheck);
});

// The builder and contact sections have no <form>, so Enter in a field
// would do nothing. Treat Enter as a click on the section's button,
// except inside a textarea where Enter must insert a newline.
function submitOnEnter(containerSelector,buttonId){
const container=document.querySelector(containerSelector);
if(!container) return;
container.addEventListener("keydown",function(e){
if(e.key!=="Enter") return;
// Enter that confirms an IME composition (e.g. Hindi input) or a
// modified Enter (Ctrl/Cmd/Alt) is not a submit request.
if(e.isComposing||e.keyCode===229) return;
if(e.ctrlKey||e.metaKey||e.altKey) return;
if(e.target.tagName==="TEXTAREA") return;
e.preventDefault();
const button=document.getElementById(buttonId);
if(button) button.click();
});
}
submitOnEnter(".form-box","download-btn");
submitOnEnter(".contact","contact-btn");

// A missing button id must not throw at load and kill the contact
// handler registered below it — register only when the node exists.
const downloadBtn=document.getElementById("download-btn");
if(downloadBtn){
downloadBtn.addEventListener("click",function(){

// A renamed or missing builder field must not throw on click —
// updateResume already bails out quietly in the same situation.
if(Object.values(fields).some(el=>!el)) return;

firstInvalidField=null;
let valid=true;

const name=fields.name.value.trim();
const role=fields.role.value.trim();
const email=fields.email.value.trim();
const phone=fields.phone.value.trim();
const location=fields.location.value.trim();
const about=fields.about.value.trim();
const edu=fields.edu.value.trim();
const exp=fields.exp.value.trim();
const skills=fields.skills.value.trim();

valid=validateField(name!=="","err-name","name")&&valid;
valid=validateField(role!=="","err-role","role")&&valid;
valid=validateField(isValidEmail(email),"err-email","email")&&valid;
valid=validateField(/^\d{10}$/.test(phone),"err-phone","phone")&&valid;
valid=validateField(location!=="","err-location","location")&&valid;
valid=validateField(about!=="","err-aboutme","aboutme")&&valid;
valid=validateField(edu!=="","err-edu","edu")&&valid;
valid=validateField(exp!=="","err-exp","exp")&&valid;
const hasSkill=skills.split(/[,;]/).some(skill=>skill.trim()!=="");
valid=validateField(hasSkill,"err-skills","skills")&&valid;

if(valid){
// Autofill can fill fields without firing input events, so refresh
// the preview from the values validation just checked — the printed
// resume must match the form, not a stale preview.
updateResume();
// Browsers name the saved PDF after the document title, so title it
// after the person instead of saving every resume as "ResumePro".
// Strip characters that are illegal in file names, and restore the
// page title once printing finishes (or is cancelled).
// Trailing dots/spaces go too: Windows silently strips them from
// file names, so "Ashu... — Resume" would not save under that name.
// Leading dots would make the saved PDF a hidden file on Linux, and
// a name that is all punctuation leaves nothing to title it with.
const fileTitle=name.replace(/[\\/:*?"<>|]/g,"").replace(/^[\s.]+/,"").replace(/[\s.]+$/,"").trim();
document.title=fileTitle?fileTitle+" \u2014 Resume":"Resume";
window.addEventListener("afterprint",function(){
document.title="ResumePro \u2014 Free Resume Builder";
},{once:true});
window.print();
}else{
const first=document.getElementById(firstInvalidField);
if(first) first.focus();
}
});
}

const contactBtn=document.getElementById("contact-btn");
if(contactBtn){
contactBtn.addEventListener("click",function(){
const btn=contactBtn;
if(btn.disabled) return;
// A status line from the last send must not sit above this attempt's
// validation errors reading as if it describes them.
setContactStatus("");

firstInvalidField=null;
let valid=true;

const nameEl=document.getElementById("c-name");
const emailEl=document.getElementById("c-email");
const messageEl=document.getElementById("c-message");
// A renamed or missing contact field must not throw on click.
if(!nameEl||!emailEl||!messageEl) return;
const name=nameEl.value.trim();
const email=emailEl.value.trim();
const message=messageEl.value.trim();

valid=validateField(name!=="","err-c-name","c-name")&&valid;
valid=validateField(isValidEmail(email),"err-c-email","c-email")&&valid;
valid=validateField(message!=="","err-c-msg","c-message")&&valid;

if(!valid){
const first=document.getElementById(firstInvalidField);
if(first) first.focus();
return;
}

if(typeof emailjs==="undefined"||typeof emailjs.send!=="function"){
setContactStatus("Email service is unavailable right now. Please try again later.");
return;
}
btn.disabled=true;
setContactStatus("");
// EmailJS has no built-in timeout: a stalled request would leave the
// button disabled forever, so race the send against a 15s timer and
// let the normal failure path re-enable it.
let timer;
const sendWithTimeout=Promise.race([
// Promise.resolve().then(...) turns a synchronous throw inside
// send() into a rejection the catch below handles; called directly,
// the throw would escape the click handler with the button already
// disabled and no status ever shown.
Promise.resolve().then(function(){
return emailjs.send("service_c51g08v","template_7s6ei6a",{
name: name,
email: email,
message: message,
});
}),
new Promise(function(_,reject){
timer=setTimeout(function(){
const err=new Error("EmailJS send timed out");
err.timedOut=true;
reject(err);
},15000);
})
]);
sendWithTimeout.then(function(){
setContactStatus("Message sent successfully!");
// Only clear fields that still hold what was sent — anything typed
// while the send was in flight is a new message, not part of the
// one that just went out, and must not be wiped.
if(nameEl.value.trim()===name) nameEl.value="";
if(emailEl.value.trim()===email) emailEl.value="";
if(messageEl.value.trim()===message) messageEl.value="";
}).catch(function(err){
// A timeout is not proof the message failed — EmailJS may still
// deliver it, so say that instead of inviting an immediate resend
// that would send the same message twice.
if(err&&err.timedOut){
setContactStatus("Sending is taking longer than usual. Your message may still go through, so please wait a bit before sending again.");
}else{
setContactStatus("Failed to send. Please try again.");
}
}).finally(function(){
// The send settled, so the timeout must not fire later.
clearTimeout(timer);
btn.disabled=false;
});
});
}

// Leaving mid-send and coming back via the back/forward cache can
// restore the page with the button still disabled and the send
// promise frozen — the form would look permanently stuck. On a
// bfcache restore, hand the button back; if the original send does
// settle afterwards, its handler still reports the real outcome.
window.addEventListener("pageshow",function(e){
if(e.persisted&&contactBtn&&contactBtn.disabled){
contactBtn.disabled=false;
setContactStatus("Sending was interrupted. Please check and send again if needed.");
}
});

// The footer year is written as 2026 in the markup (the no-JS
// fallback); keep it current so the copyright line never goes stale
// in January.
const footerYear=document.getElementById("footer-year");
if(footerYear) footerYear.textContent=new Date().getFullYear();

// Nav scroll-spy: mark the link for the section currently in view so
// keyboard and screen-reader users always know where they are.
// The sticky navbar is ~92px tall, so the middle band of the viewport
// decides the current section instead of the raw viewport top.
(function initScrollSpy(){
const links=Array.from(document.querySelectorAll(".nav-links a"));
if(!links.length) return;
const bySection=new Map();
links.forEach(link=>{
const href=link.getAttribute("href");
if(!href||!href.startsWith("#")) return;
const section=document.getElementById(href.slice(1));
if(section) bySection.set(section,link);
});
if(!bySection.size) return;
function setCurrent(link){
links.forEach(l=>l.removeAttribute("aria-current"));
if(link) link.setAttribute("aria-current","location");
}
// No observer (very old browsers): leave the links unmarked rather
// than guessing the current section from scroll position.
if(typeof IntersectionObserver==="undefined") return;
const observer=new IntersectionObserver(entries=>{
entries.forEach(entry=>{
if(entry.isIntersecting) setCurrent(bySection.get(entry.target));
});
},{rootMargin:"-40% 0px -55% 0px"});
bySection.forEach((link,section)=>observer.observe(section));
// Mark the first section until the observer fires.
setCurrent(bySection.values().next().value);
})();
