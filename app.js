/**
 * app.js
 * โหลดไฟล์เพจ (page-*.html) แล้วแทรกเฉพาะส่วน <body> ... </body> ลงใน #content
 * เขียนให้เข้าใจง่ายสำหรับน้อง ปวช.
 */

// ทุกครั้งที่ refresh หรือเปิดไฟล์ page-xxx.html โดยตรง
// จะถูกบังคับกลับไปที่ index.html
if (!location.pathname.endsWith("index.html#home") && location.pathname !== "/") {
  window.location.href = "index.html#home";
}

/* แผนที่ชื่อเพจน => ไฟล์จริง */
const PAGES = {
  home: 'page-home.html',
  satduansip: 'page-satduansip.html',
  chakphra: 'page-chakphra.html',
  manora: 'page-manora.html',
  nangtalung: 'page-nangtalung.html',
  southernfood: 'page-southernfood.html',
  kolaeboat: 'page-kolaeboat.html',
  haephakhuenthat: 'page-haephakhuenthat.html',
  floatingboat: 'page-floatingboat.html',
  ronggeng: 'page-ronggeng.html',
  pvfest: 'page-pvfest.html',
  about: 'page-about.html',
  contact: 'page-contact.html',
};

/* DOM element หลักที่จะแทรกเนื้อหา */
const contentEl = document.getElementById('content');

/* ฟังก์ชันหลัก: โหลดเพจ */
async function loadPage(pageKey){
  const file = PAGES[pageKey] || PAGES['home'];
  try {
    // ดึงไฟล์ HTML
    const res = await fetch(file, { cache: "no-store" });
    if (!res.ok) throw new Error('ไม่พบไฟล์: ' + file);

    const text = await res.text();

    // พยายามหา <body>...</body> หากมีให้ใช้เฉพาะข้างใน
    const bodyMatch = text.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
    const html = bodyMatch ? bodyMatch[1] : text;

    // แทรกเนื้อหาเข้าไป
    contentEl.innerHTML = html;

    // ตั้ง active ให้เมนู
    setActive(pageKey);

    // เลื่อนขึ้นบน
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // เรียกฟังก์ชันตั้งค่าเพิ่มเติมถ้าจำเป็น
    afterRender();
  } catch (err) {
    contentEl.innerHTML = `<div class="alert alert-danger">เกิดข้อผิดพลาด: ${err.message}</div>`;
  }
}

/* ตั้ง active class ให้ลิงก์ที่ถูกเลือก */
function setActive(key){
  document.querySelectorAll('[data-page]').forEach(el => el.classList.remove('active'));
  document.querySelectorAll(`[data-page="${key}"]`).forEach(el => el.classList.add('active'));
  // เก็บใน hash เพื่อให้ปุ่ม back/forward ทำงาน
  if (window.location.hash !== '#' + key) {
    window.location.hash = key;
  }
}

/* หลังจาก render แล้ว ถ้ามีปุ่มภายในเนื้อหาให้ผูก event อีกที */
function afterRender(){
  // ตัวอย่าง: ผูกลิงก์ภายในเนื้อหาที่มี data-page (กรณีลิงก์ภายใน page)
  document.querySelectorAll('#content [data-page]').forEach(a => {
    a.addEventListener('click', function(e){
      const page = this.getAttribute('data-page');
      if (page) {
        e.preventDefault();
        loadPage(page);
      }
    });
  });

  // ถ้ามีการ์ดหรือปุ่มที่ต้องการ JS เพิ่ม สามารถเพิ่มตรงนี้
}

/* จัดการคลิกทั่วหน้า: ถ้าคลิกที่ element ที่มี data-page ให้ load เพจ */
document.addEventListener('click', function(e){
  const a = e.target.closest('[data-page]');
  if (a) {
    e.preventDefault();
    const page = a.getAttribute('data-page');
    loadPage(page);
  }
});

/* เมื่อเปลี่ยน hash (back/forward) ให้โหลดหน้า */
window.addEventListener('hashchange', () => {
  const key = window.location.hash.replace('#','') || 'home';
  loadPage(key);
});

/* Back to top button */
const backBtn = document.getElementById('backToTop');
window.addEventListener('scroll', () => {
  if (window.scrollY > 600) backBtn.style.display = 'block';
  else backBtn.style.display = 'none';
});
backBtn.addEventListener('click', () => window.scrollTo({ top:0, behavior:'smooth' }));

/* Dropdown: เปิดเมื่อ hover (desktop) และ focus (เข้าถึงด้วยคีย์บอร์ด) */
document.querySelectorAll('.dropdown').forEach(dd => {
  dd.addEventListener('mouseenter', () => dd.classList.add('show'));
  dd.addEventListener('mouseleave', () => dd.classList.remove('show'));
  dd.addEventListener('focusin', () => dd.classList.add('show'));
  dd.addEventListener('focusout', () => dd.classList.remove('show'));
});

/* แสดงปีใน footer */
const cop = document.getElementById('copyright');
if (cop) cop.textContent = `10 วัฒนธรรมที่น่าสนใจในภาคใต้ © ${new Date().getFullYear()} `;

/* โหลดหน้าเริ่มต้น เมื่อ DOM พร้อม */
document.addEventListener('DOMContentLoaded', () => {
  const key = window.location.hash.replace('#','') || 'home';
  loadPage(key);
});

/* gallery */

/* หลังจาก render แล้ว ถ้ามีปุ่มภายในเนื้อหาให้ผูก event อีกที */
function afterRender(){
  // ลิงก์ภายใน
  document.querySelectorAll('#content [data-page]').forEach(a => {
    a.addEventListener('click', function(e){
      const page = this.getAttribute('data-page');
      if (page) {
        e.preventDefault();
        loadPage(page);
      }
    });
  });

  // 📸 Gallery Lightbox
  const gallery = Array.from(document.querySelectorAll('.gallery .card'));
  if (gallery.length) {
    const lb = document.getElementById('lightbox');
    const lbImg = document.getElementById('lbImg');
    const lbIndex = document.getElementById('lbIndex');
    const btnPrev = document.getElementById('btnPrev');
    const btnNext = document.getElementById('btnNext');
    const btnClose = document.getElementById('btnClose');
    let i = 0;

    function show(idx){
      i = (idx + gallery.length) % gallery.length;
      const fig = gallery[i];
      lbImg.src = fig.dataset.full || fig.querySelector('img').src;
      lbImg.alt = fig.dataset.alt || '';
      lbIndex.textContent = (i+1) + ' / ' + gallery.length;
      lb.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
    function close(){
      lb.classList.remove('open');
      document.body.style.overflow = '';
      lbImg.src = '';
    }
    function next(){ show(i+1); }
    function prev(){ show(i-1); }

    gallery.forEach((fig, idx)=> fig.addEventListener('click', ()=> show(idx)));
    btnNext.addEventListener('click', next);
    btnPrev.addEventListener('click', prev);
    btnClose.addEventListener('click', close);
    lb.addEventListener('click', (e)=>{ if(e.target === lb) close(); });
    window.addEventListener('keydown', (e)=>{
      if(!lb.classList.contains('open')) return;
      if(e.key === 'Escape') close();
      else if(e.key === 'ArrowRight') next();
      else if(e.key === 'ArrowLeft') prev();
    });
  }
}

/*ตัวอย่างหน้าแรก(skip)*/

(function () {
  const DURATION = 10; // วินาที
  const splash = document.getElementById("splash");
  const skipBtn = document.getElementById("skip");
  const secEl = document.getElementById("sec");

  let timeLeft = DURATION;
  secEl.textContent = timeLeft;

  const timer = setInterval(() => {
    timeLeft--;
    secEl.textContent = timeLeft;
    if (timeLeft <= 0) {
      clearInterval(timer);
      closeSplash();
    }
  }, 1000);

  function closeSplash() {
    splash.setAttribute("hidden", "");
  }

  skipBtn.addEventListener("click", () => {
    clearInterval(timer);
    closeSplash();
  });
})();

