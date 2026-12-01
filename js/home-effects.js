(() => {
  // 1. Typing role animation
  const roleEl = document.getElementById('typing-role');
  if (roleEl) {
    const roles = ['Web Developer', 'AI Enthusiast', 'Graphic Designer'];
    let roleIdx = 0;
    let charIdx = roles[0].length;
    let deleting = true;

    function tick() {
      const current = roles[roleIdx];
      if (deleting) {
        charIdx--;
        roleEl.textContent = current.slice(0, charIdx);
        if (charIdx === 0) {
          deleting = false;
          roleIdx = (roleIdx + 1) % roles.length;
          setTimeout(tick, 350);
          return;
        }
        setTimeout(tick, 45);
      } else {
        charIdx++;
        roleEl.textContent = current.slice(0, charIdx);
        if (charIdx === current.length) {
          deleting = true;
          setTimeout(tick, 1800);
          return;
        }
        setTimeout(tick, 85);
      }
    }

    setTimeout(tick, 1800);
  }

  // 2. Subtle 3D tilt on .wrapper card
  const wrapper = document.querySelector('.wrapper');
  if (wrapper) {
    wrapper.addEventListener('mousemove', (e) => {
      const rect = wrapper.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      wrapper.style.transform = `perspective(1000px) rotateX(${(-y * 4).toFixed(2)}deg) rotateY(${(x * 4).toFixed(2)}deg) translateY(-6px)`;
    });

    wrapper.addEventListener('mouseleave', () => {
      wrapper.style.transform = '';
    });
  }
})();
