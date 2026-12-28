export const QUICK_EMOJIS = ['🥹','💯','🔥','❤️','😂','👍','😭','🙏','😍','⚡','🎉','🖤','😎','🤝','💀','👀'];
export const BESEDA_STICKERS = [
  { id: 's1', icon: '👋', text: 'Привет!', anim: 'stk-wave' },
  { id: 's2', icon: '❤️', text: 'Люблю!', anim: 'stk-beat' },
  { id: 's3', icon: '😂', text: 'Ха-ха!', anim: 'stk-shake' },
  { id: 's4', icon: '🤔', text: 'Хм...', anim: 'stk-float' },
  { id: 's5', icon: '😎', text: 'ТОП!', anim: 'stk-pop' },
  { id: 's6', icon: '🤯', text: 'ОГО!', anim: 'stk-pop' },
  { id: 's7', icon: '☕', text: 'Кофе?', anim: 'stk-float' },
  { id: 's8', icon: '😴', text: 'Сплю', anim: 'stk-float' },
  { id: 's9', icon: '🥳', text: 'УРА!', anim: 'stk-shake' },
  { id: 's10', icon: '💡', text: 'ИДЕЯ!', anim: 'stk-beat' },
  { id: 's11', icon: '🤙', text: 'На связи!', anim: 'stk-wave' },
  { id: 's12', icon: '🤗', text: 'Обнимаю!', anim: 'stk-beat' },
  { id: 's13', icon: '💻', text: 'В работе', anim: 'stk-pop' },
  { id: 's14', icon: '⚡', text: 'Бегу!', anim: 'stk-shake' },
  { id: 's15', icon: '🥺', text: 'Грустно', anim: 'stk-float' },
  { id: 's16', icon: '🤦', text: 'Мда...', anim: 'stk-shake' },
  { id: 's17', icon: '🔥', text: 'Супер!', anim: 'stk-pop' },
  { id: 's18', icon: '🎁', text: 'Тебе!', anim: 'stk-beat' },
  { id: 's19', icon: '💖', text: 'Спасибо!', anim: 'stk-beat' },
  { id: 's20', icon: '✌️', text: 'Пока!', anim: 'stk-wave' }
];
export function renderStickerPicker(container, onSelectSticker, onPickEmoji) {
  const emRow = '<div class="emoji-strip">' + QUICK_EMOJIS.map(em => '<button class="em-btn" data-em="' + em + '">' + em + '</button>').join('') + '</div>';
  const stGrid = '<div class="sticker-grid">' + BESEDA_STICKERS.map(s => '<button class="stk-cell" data-sid="' + s.id + '"><div class="stk-ico ' + s.anim + '">' + s.icon + '</div><span>' + s.text + '</span></button>').join('') + '</div>';
  container.innerHTML = emRow + stGrid;
  container.querySelectorAll('.em-btn').forEach(b => b.onclick = () => { if (onPickEmoji) onPickEmoji(b.dataset.em); });
  container.querySelectorAll('.stk-cell').forEach(btn => btn.onclick = () => { const st = BESEDA_STICKERS.find(x => x.id === btn.dataset.sid); if (st) onSelectSticker(st); });
}
