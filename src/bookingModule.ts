// Модуль бронювання Roomster в iframe. Він сам надсилає сторінці повідомлення:
// число — нова висота вмісту, 'scrollToTop' — показати початок модуля, { action: 'redirect', url } — відкрити сторінку оплати
export const connectBookingModule = (frame: HTMLIFrameElement, onHeight: (height: number) => void) => {
  window.addEventListener('message', ({ origin, source, data }) => {
    // На сторінці два модулі (перший екран і вікно «Забронювати»): кожен слухає лише свій iframe
    if (source !== frame.contentWindow || origin !== new URL(frame.src).origin) return;

    if (data === 'scrollToTop') frame.parentElement!.scrollIntoView({ behavior: 'smooth' });
    else if (data?.action === 'redirect') {
      if (/^https?:\/\//.test(data.url)) window.open(data.url, '_blank');
    }
    // Під час завантаження і в закритому вікні модуль надсилає майже нульову висоту — її пропускаємо
    else if (Number(data) > 100) onHeight(Math.ceil(Number(data)));
  });
};
