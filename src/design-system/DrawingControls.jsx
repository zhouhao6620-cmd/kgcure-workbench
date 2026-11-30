import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown, FileImage, RectangleHorizontal, SlidersHorizontal } from 'lucide-react';
import { DrawingConfigurationDialog } from './DrawingRecipe.jsx';
import { AUTO, CATEGORICAL_PALETTES, NUMERIC_PALETTES } from './drawing-recipes.js';

const RATIOS = [AUTO, '16:9', '4:3', '1:1', '9:16'];
const FORMATS = [AUTO, 'PNG', 'JPG', 'PDF', 'SVG'];
const [nature, okabe, set2, bmj, ...journals] = CATEGORICAL_PALETTES;
const PALETTES = [
  { name: AUTO, colors: ['#A5B2C7', '#C6D2DF', '#E1E7EE', '#EDF0F4'] },
  okabe, bmj, nature, ...journals, set2, ...NUMERIC_PALETTES,
];

function MiniSwatches({ colors }) {
  return <span className="ds-draw-mini-swatches" aria-hidden="true">
    {colors.slice(0, 4).map(color => <i key={color} style={{ backgroundColor: color }} />)}
  </span>;
}

export function DrawingControls({ values, onChange, recipe, onRecipeChange }) {
  const [open, setOpen] = useState(null);
  const [dialog, setDialog] = useState(null);
  const root = useRef(null);
  const trigger = useRef(null);
  const menu = useRef(null);
  const id = useId();
  const currentPalette = PALETTES.find(palette => palette.name === recipe.color) ?? PALETTES[0];

  useEffect(() => {
    if (!open) return;
    function dismiss(event) {
      if (!root.current?.contains(event.target)) setOpen(null);
    }
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [open]);

  function closeMenu() {
    setOpen(null);
    trigger.current?.focus();
  }

  function openMenu(key, target) {
    trigger.current = target;
    setOpen(key);
    requestAnimationFrame(() => menu.current?.querySelector('[aria-checked=true]')?.focus());
  }

  function handleMenuKeys(event) {
    if (!open || !menu.current) return;
    if (event.key === 'Tab') {
      closeMenu();
      return;
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      closeMenu();
      return;
    }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const items = [...menu.current.querySelectorAll('button')];
    const index = items.indexOf(document.activeElement);
    const step = event.key === 'ArrowUp' ? -1 : 1;
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : (index + step + items.length) % items.length;
    items[next]?.focus();
  }

  function renderControl({ key, label, caption, icon, selected, options, renderIcon, onSelect }) {
    const menuId = id + '-' + key;
    return <div className="ds-draw-control">
      <button type="button" className="sp-tool-select" aria-label={label + '：' + selected}
        aria-haspopup="menu" aria-expanded={open === key} aria-controls={open === key ? menuId : undefined}
        onClick={event => open === key ? setOpen(null) : openMenu(key, event.currentTarget)}
        onKeyDown={event => {
          if (open === key || !['ArrowDown', 'ArrowUp'].includes(event.key)) return;
          event.preventDefault();
          event.stopPropagation();
          openMenu(key, event.currentTarget);
        }}>
        {icon}<span>{caption}</span><ChevronDown size={12} aria-hidden="true" />
      </button>
      {open === key && <div className={'ds-draw-menu ds-draw-' + key + '-menu'} ref={menu} role="menu" aria-label={label} id={menuId}>
        <div className="ds-draw-menu-options" role="group">
          {options.map(option => <button key={option} type="button" role="menuitemradio" aria-checked={selected === option}
            onClick={() => { onSelect(option); closeMenu(); }}>
            {renderIcon?.(option)}<span className="ds-draw-menu-label">{option}</span>
            {selected === option && <Check size={16} aria-hidden="true" />}
          </button>)}
        </div>
        {key === 'palette' && <div className="ds-draw-custom-action" role="none">
          <button type="button" role="menuitem" aria-haspopup="dialog" onClick={() => { closeMenu(); setDialog('recipe'); }}>
            自定义绘图配方
          </button>
        </div>}
      </div>}
    </div>;
  }

  return <>
    <div className="ds-draw-controls" ref={root} onKeyDown={handleMenuKeys}>
      {renderControl({
        key: 'ratio', label: '绘图比例', caption: '比例 · ' + values.ratio, selected: values.ratio, options: RATIOS,
        icon: <RectangleHorizontal size={16} aria-hidden="true" />,
        renderIcon: option => <span className="ds-draw-ratio-icon" aria-hidden="true">
          <i style={{ width: option === '9:16' ? 9 : 16, aspectRatio: option === AUTO ? '4/3' : option.replace(':', '/') }} />
        </span>,
        onSelect: option => onChange('ratio', option),
      })}
      {renderControl({
        key: 'palette', label: '色块配色', caption: '色块配色', selected: recipe.color, options: PALETTES.map(palette => palette.name),
        icon: <MiniSwatches colors={currentPalette.colors} />,
        renderIcon: option => <MiniSwatches colors={PALETTES.find(palette => palette.name === option).colors} />,
        onSelect: color => onRecipeChange({ ...recipe, color }),
      })}
      {renderControl({
        key: 'format', label: '图片格式', caption: values.format === AUTO ? '图片格式' : '图片格式 · ' + values.format,
        selected: values.format, options: FORMATS, icon: <FileImage size={16} aria-hidden="true" />,
        onSelect: option => onChange('format', option),
      })}
      <div className="ds-draw-control">
        <button type="button" className="sp-tool-select" aria-haspopup="dialog" onClick={() => { setOpen(null); setDialog('advanced'); }}>
          <SlidersHorizontal size={16} aria-hidden="true" /><span>高级设置</span>
        </button>
      </div>
    </div>
    {dialog && <DrawingConfigurationDialog value={recipe} pictureOnly={dialog === 'advanced'}
      onClose={() => setDialog(null)} onApply={selection => { onRecipeChange(selection); setDialog(null); }} />}
  </>;
}
