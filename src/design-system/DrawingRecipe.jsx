import { useId, useState } from 'react';
import { ChartNoAxesColumnIncreasing, Check, Grid3X3, Sparkles, Workflow } from 'lucide-react';
import { Button, Modal } from '../design-preview/components.jsx';
import { WorkspaceSelect } from './WorkspaceSelect.jsx';
import { AUTO, CATEGORICAL_PALETTES, NUMERIC_PALETTES, PICTURE_SETTINGS, RECIPES, createRecipe, getRecipeName, isNumericPalette } from './drawing-recipes.js';

const RECIPE_ICONS = [Sparkles, Workflow, ChartNoAxesColumnIncreasing, Grid3X3];
const BAR_VALUES = [[2.5, 3.1, 3.5], [2.8, 4.4, 5.6], [3.1, 5.2, 6.8]];
const HEAT_VALUES = [
  [0, 1, 1, 2, 3, 4],
  [1, 2, 3, 4, 4, 3],
  [1, 1, 3, 4, 2, 1],
  [2, 3, 4, 3, 1, 0],
];

function Swatches({ colors, numeric }) {
  return <span className="ds-recipe-swatches" aria-hidden="true">
    {numeric
      ? <i style={{ backgroundImage: `linear-gradient(90deg, ${colors.join(', ')})` }} />
      : colors.map(color => <i key={color} style={{ backgroundColor: color }} />)}
  </span>;
}

function PalettePreview({ palette, numeric, active }) {
  return <figure className="ds-recipe-preview">
    <figcaption>
      <strong>配色预览</strong>
      <span>{active ? palette.name : `示例方案 · ${palette.name}`}</span>
    </figcaption>
    {numeric
      ? <div className="ds-recipe-heat">
          <div className="ds-recipe-heat-grid" aria-hidden="true">
            {HEAT_VALUES.flat().map((value, index) => <i key={index} style={{ backgroundColor: palette.colors[Math.round(value / 4 * (palette.colors.length - 1))] }} />)}
          </div>
          <div className="ds-recipe-heat-legend" aria-hidden="true">
            <span>低</span><Swatches colors={palette.colors} numeric /><span>高</span>
          </div>
        </div>
      : <div className="ds-recipe-bar-chart" aria-hidden="true">
          <div className="ds-recipe-axis">{[8, 6, 4, 2, 0].map(value => <span key={value}>{value}</span>)}</div>
          <div className="ds-recipe-bar-plot">
            {BAR_VALUES.map((group, index) => <div className="ds-recipe-bar-group" key={index}>
              {group.map((value, series) => <i key={series} style={{ height: `${value / 8 * 100}%`, backgroundColor: palette.colors[series] }} />)}
            </div>)}
          </div>
          <div className="ds-recipe-bar-labels">{[1, 3, 7].map(day => <span key={day}>第 {day} 天</span>)}</div>
        </div>}
    <p>{numeric ? '热图示例' : '分组柱状图示例'}</p>
  </figure>;
}

function RecipeOptions({ value, onChange }) {
  const id = useId();
  const [numeric, setNumeric] = useState(() => isNumericPalette(value.color));
  const palettes = numeric ? NUMERIC_PALETTES : CATEGORICAL_PALETTES;
  const selectedPalette = palettes.find(palette => palette.name === value.color);
  const recipeName = getRecipeName(value);
  function choosePreset(recipe) {
    onChange(createRecipe(recipe));
    setNumeric(isNumericPalette(recipe.color));
  }

  function renderPalette(palette) {
    const selected = value.color === palette.name;
    return <label className="ds-recipe-color" key={palette.name}>
      <input type="radio" name={id + '-palette'} checked={selected} onChange={() => onChange({ ...value, color: palette.name })} />
      <span className="ds-recipe-color-face">
        <Swatches colors={palette.colors} numeric={numeric} />
        <span className="ds-recipe-color-copy">
          <span>{palette.name}</span>
          <small>{palette.note}</small>
        </span>
        {selected && <Check size={15} aria-hidden="true" />}
      </span>
    </label>;
  }

  return <>
    <fieldset className="ds-recipe-presets">
      <legend className="sr-only">选择配方</legend>
      {RECIPES.map((recipe, index) => {
        const Icon = RECIPE_ICONS[index];
        return <label className="ds-recipe-preset" key={recipe.name}>
          <input type="radio" name={id + '-recipe'} checked={recipeName === recipe.name} onChange={() => choosePreset(recipe)} />
          <span className="ds-recipe-preset-face">
            <Icon size={17} strokeWidth={1.7} aria-hidden="true" />
            <span>{recipe.name}</span>
            {recipeName === recipe.name && <Check size={14} aria-hidden="true" />}
          </span>
        </label>;
      })}
    </fieldset>
    <fieldset className="ds-recipe-segments">
      <legend className="sr-only">配色类型</legend>
      {[['分类配色', false], ['数值色阶', true]].map(([label, option]) => <label key={label}>
        <input type="radio" name={id + '-palette-type'} checked={numeric === option} onChange={() => setNumeric(option)} />
        <span>{label}</span>
      </label>)}
    </fieldset>
    <div className="ds-recipe-palette-grid">
      <PalettePreview palette={selectedPalette ?? palettes[0]} numeric={numeric} active={Boolean(selectedPalette)} />
      <fieldset className="ds-recipe-palette-list">
        <legend className="sr-only">{numeric ? '选择数值色阶' : '选择分类配色'}</legend>
        {palettes.map(renderPalette)}
      </fieldset>
    </div>
  </>;
}

export function DrawingConfigurationDialog({ value, onApply, onClose, pictureOnly }) {
  const [draft, setDraft] = useState(value);

  function resetPicture() {
    setDraft(current => ({ ...createRecipe(RECIPES[0]), color: current.color }));
  }

  return <Modal title={pictureOnly ? '高级设置' : '自定义绘图配方'} onClose={onClose}
    wide={!pictureOnly} className={pictureOnly ? 'ds-draw-advanced-modal' : 'ds-recipe-modal'}
    footer={pictureOnly ? <>
      <Button onClick={resetPicture}>恢复默认</Button>
      <Button variant="primary" onClick={() => onApply(draft)}>完成</Button>
    </> : <>
      <button type="button" className="ds-recipe-smart-color" aria-pressed={draft.color === AUTO}
        onClick={() => setDraft(current => ({ ...current, color: AUTO }))}>
        <Sparkles size={16} aria-hidden="true" />使用智能配色
      </button>
      <div className="ds-draw-dialog-actions">
        <Button onClick={onClose}>取消</Button>
        <Button variant="primary" onClick={() => onApply(draft)}><Check size={16} aria-hidden="true" />使用此配方方案</Button>
      </div>
    </>}>
    <div className="ds-recipe">
      {pictureOnly ? PICTURE_SETTINGS.map(([key, label, options]) => <fieldset className="ds-draw-advanced-options" key={key}>
        <legend>{label}</legend>
        <div>{options.map(option => <Button key={option} small aria-pressed={draft[key] === option}
          onClick={() => setDraft(current => ({ ...current, [key]: option }))}>{option}</Button>)}</div>
      </fieldset>) : <>
        <RecipeOptions value={draft} onChange={setDraft} />
        <fieldset className="ds-recipe-picture">
          <legend className="sr-only">画面设置</legend>
          {PICTURE_SETTINGS.map(([key, label, options]) => <WorkspaceSelect
            key={key} label={label} showLabel value={draft[key]} options={options}
            onChange={selection => setDraft(current => ({ ...current, [key]: selection }))}
          />)}
        </fieldset>
      </>}
    </div>
  </Modal>;
}
