document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.scroll-btn').forEach((button) => {
    const direction = button.getAttribute('data-direction');
    const targetId = button.getAttribute('data-target');
    const container = document.getElementById(targetId);
    
    if (!container) return;

    button.addEventListener('click', () => {
      const scrollAmount = 300;
      container.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    });
  });
});
