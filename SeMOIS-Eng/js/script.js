
// Toggle nav for mobile
const navbarNav = document.querySelector(".navbar-nav");
const menuBtn = document.querySelector("#menu");
if (menuBtn) {
  menuBtn.onclick = () => navbarNav.classList.toggle("active");
  document.addEventListener("click", (e)=>{
    if (!menuBtn.contains(e.target) && !navbarNav.contains(e.target)) navbarNav.classList.remove("active");
  });
}
// Language switcher (links to peer folders)
document.querySelectorAll('select.lang').forEach(sel=>{
  sel.addEventListener('change', e=>{
    const target = e.target.value;
    // Assumes same file name exists in sibling language folder
    const path = window.location.pathname;
    const parts = path.split('/').filter(Boolean);
    if (parts.length >= 2) {
      parts[parts.length-2] = target; // folder name
      const newPath = '/' + parts.join('/');
      window.location.href = newPath;
    } else {
      window.location.href = '/' + target + '/index.html';
    }
  });
});
