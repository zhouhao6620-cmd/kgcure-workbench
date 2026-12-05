import { useContext, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, ChevronRight, FileText, Table2, TriangleAlert, Upload } from 'lucide-react';
import { AttachmentChip, Modal, StatusTag } from '../design-preview/components.jsx';
import { AttachmentFileList, AttachmentSourceMenu } from './ComposerAttachmentPicker.jsx';
import { WorkspaceSelect } from './WorkspaceSelect.jsx';
import { addComposerAttachments, ComposerSources } from './composer-sources.js';
import './task-configuration.css';

export const taskMaterialsTitle = '请补充完善任务资料';
export const taskMaterialsConfirmed = '我已完善任务背景资料。';

export function configurationFields(item) {
  return item.fields.length ? item.fields : [
    { label: '研究目标', required: true, description: '说明希望完成的研究任务与交付形式。' },
  ];
}

export function configurationSummary(fields, config) {
  return fields.flatMap((field, index) => {
    if (field.type === 'files') return [];
    const value = config.values[field.key ?? index];
    const text = Array.isArray(value) ? value.join('、') : value?.trim();
    return [[field.label, text || '未填写']];
  });
}

function fieldIsRequired(field, values) {
  return field.required || Boolean(field.requiredWhen && values[field.requiredWhen.key] === field.requiredWhen.value);
}

function acceptedFile(file, extensions) {
  return !extensions?.length || extensions.some(extension => file.name.toLowerCase().endsWith(`.${extension}`));
}

function fieldIsFilled(field, values, files) {
  if (field.type === 'files') {
    return files.some(file => acceptedFile(file, field.requiredExtensions ?? field.extensions));
  }
  const value = values[field.key];
  return Array.isArray(value) ? value.length > 0 : Boolean(value?.trim());
}

function missingFieldMessage(field) {
  if (field.type === 'files') return field.requiredExtensions ? '请上传题录表' : '请上传必填材料';
  if (field.type === 'text') return `请填写${field.label}`;
  return `请选择${field.label}`;
}

function FieldCaption({ field, required }) {
  return <>
    {field.label}
    {required ? <small className="sp-required ds-config-required"><span aria-hidden="true">*</span> 必填</small>
      : field.optional && <small className="ds-config-optional">（选填）</small>}
  </>;
}

function MaterialsGuide({ children }) {
  return <details className="ds-materials">
    <summary>材料要求与适用范围<ChevronRight size={14} aria-hidden="true"/></summary>
    <p>{children}</p>
  </details>;
}

function ConfigurationMaterials({ field, files, setFiles, required, readOnly, invalid }) {
  const id = useId();
  const sources = useContext(ComposerSources);
  const anchor = useRef(null);
  const trigger = useRef(null);
  const fileInput = useRef(null);
  const [menuDirection, setMenuDirection] = useState(null);
  const [source, setSource] = useState(null);
  const [hasRejectedFiles, setHasRejectedFiles] = useState(false);
  const help = required && field.requiredHelp ? field.requiredHelp : field.help;

  useEffect(() => {
    if (!menuDirection) return;
    function closeOutside(event) {
      if (!anchor.current?.contains(event.target)) setMenuDirection(null);
    }
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [menuDirection]);

  function addFiles(selected) {
    const accepted = selected.filter(file => acceptedFile(file, field.extensions));
    setHasRejectedFiles(accepted.length < selected.length);
    setFiles(previous => addComposerAttachments(previous, accepted));
  }

  function onChoose(event) {
    addFiles(Array.from(event.currentTarget.files));
    event.currentTarget.value = '';
  }

  function toggleMenu() {
    if (menuDirection) {
      setMenuDirection(null);
      return;
    }
    const bounds = trigger.current.getBoundingClientRect();
    const scrollBounds = anchor.current.closest('.sp-chat-scroll')?.getBoundingClientRect();
    const below = Math.min(scrollBounds?.bottom ?? window.innerHeight, window.innerHeight) - bounds.bottom;
    const above = bounds.top - Math.max(scrollBounds?.top ?? 0, 0);
    setMenuDirection(below < 156 && above > below ? 'above' : 'below');
  }

  function closeFileList() {
    setSource(null);
    trigger.current?.focus();
  }

  return <div className="ds-config-field ds-config-materials" data-invalid={invalid || undefined}>
    <div className="ds-config-caption-row">
      <label id={id + '-label'} className="ds-config-label" htmlFor={id}>
        <FieldCaption field={field} required={required}/>
      </label>
      {help && <small className="ds-config-hint" id={id + '-hint'}>{help}</small>}
    </div>
    <div ref={anchor} className="ds-config-upload-anchor" onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setMenuDirection(null);
    }} onKeyDown={event => {
      if (event.key !== 'Escape' || !menuDirection) return;
      event.preventDefault();
      event.stopPropagation();
      setMenuDirection(null);
      trigger.current.focus();
    }}>
      <button ref={trigger} id={id} className="sp-config-upload" type="button" disabled={readOnly}
        aria-haspopup="menu" aria-expanded={Boolean(menuDirection) && !readOnly} aria-describedby={help ? id + '-hint' : undefined}
        aria-invalid={invalid || undefined} onClick={toggleMenu}>
        <Upload size={18} aria-hidden="true"/><span>上传文件</span><ChevronDown size={14} aria-hidden="true"/>
      </button>
      {!readOnly && menuDirection && <AttachmentSourceMenu className={'ds-config-source-menu is-' + menuDirection}
        onLocal={() => { setMenuDirection(null); trigger.current.focus(); fileInput.current.click(); }}
        onBrowse={next => { setMenuDirection(null); setSource(next); }}/>}
      <input ref={fileInput} className="sp-visually-hidden" tabIndex={-1} type="file" multiple accept={field.accept}
        disabled={readOnly} aria-label="选择本地附件" onChange={onChoose}/>
    </div>
    {!readOnly && source && createPortal(
      <Modal title={source === 'library' ? '从我的文件库添加' : '从我的科研空间添加'} onClose={closeFileList} wide placement="search">
        <AttachmentFileList source={source} library={sources?.library ?? []} spaces={sources?.spaces ?? []}
          filesBySpace={sources?.filesBySpace ?? {}} onSelect={file => { addFiles([file]); closeFileList(); }}/>
      </Modal>,
      anchor.current.closest('.sp-design-app') || document.body
    )}
    {field.guide && <MaterialsGuide>{field.guide}</MaterialsGuide>}
    {!readOnly && hasRejectedFiles && <small className="ds-config-error" role="alert">部分文件格式不符合要求，请按上方提示选择。</small>}
    {files.length > 0 && <div className="ds-config-attachment-list" data-multiple={files.length > 1}>
      {files.map(file => <AttachmentChip key={file.id} name={file.name}
        onRemove={readOnly ? undefined : () => setFiles(previous => previous.filter(entry => entry.id !== file.id))}/>)}
    </div>}
  </div>;
}

function ConfigurationChoices({ field, value = [], onChange, required, readOnly, invalid }) {
  const id = useId();
  function toggle(option) {
    onChange(value.includes(option) ? value.filter(entry => entry !== option) : [...value, option]);
  }

  return <fieldset className="ds-config-field ds-config-choices" disabled={readOnly} aria-invalid={invalid || undefined}
    aria-describedby={field.help ? id : undefined}>
    <legend className="ds-config-label">
      <span className="ds-config-caption-row">
        <span><FieldCaption field={field} required={required}/></span>
        {field.help && <small className="ds-config-hint" id={id}>{field.help}</small>}
      </span>
    </legend>
    <div className="ds-config-options">
      {field.options.map(option => {
        const icon = field.icons?.[option];
        const Icon = icon === 'table' ? Table2 : FileText;
        return <label className="ds-config-option" key={option}>
          <input type="checkbox" checked={value.includes(option)} onChange={() => toggle(option)}/>
          <span className="ds-config-option-body">
            {icon && <span className="ds-config-option-icon"><Icon size={17} strokeWidth={1.6} aria-hidden="true"/></span>}
            <span>{option}</span>
            <span className="ds-config-option-mark" aria-hidden="true"><Check size={12} strokeWidth={2.2}/></span>
          </span>
        </label>;
      })}
    </div>
  </fieldset>;
}

function ConfigurationField({ field, value, onChange, required, readOnly, invalid }) {
  const id = useId();
  if (field.type === 'select') {
    return <WorkspaceSelect label={field.label} labelContent={<FieldCaption field={field} required={required}/>}
      options={field.options} value={value} onChange={onChange} disabled={readOnly} showLabel/>;
  }
  if (field.type === 'checkboxes') {
    return <ConfigurationChoices {...{ field, value, onChange, required, readOnly, invalid }}/>;
  }

  return <label className="sp-field ds-config-field">
    <span className="ds-config-caption-row">
      <span className="ds-config-label"><FieldCaption field={field} required={required}/></span>
      {field.help && <small className="ds-config-hint" id={id}>{field.help}</small>}
    </span>
    <textarea rows={4} aria-label={field.label} disabled={readOnly} required={required} aria-invalid={invalid || undefined}
      aria-describedby={field.help ? id : undefined} value={value ?? ''} placeholder={field.placeholder}
      onChange={event => onChange(event.target.value)}/>
  </label>;
}

function sourceFields(item) {
  return configurationFields(item).map((field, key) => ({
    ...field, key, type: 'text', placeholder: field.example || field.description, help: field.description,
  }));
}

export function SourceConfiguration({ item, example, topic, model, onConfirm, locked, skipped, saved, initialAttachments = [] }) {
  const fields = example?.fields ?? sourceFields(item);
  const [values, setValues] = useState(() => {
    if (saved?.values) return saved.values;
    if (example) return example.defaults;
    return Object.fromEntries(fields.map((field, index) => [field.key,
      index === 0 && /主题|研究问题|研究目标|分析要求|任务描述|任务目标/.test(field.label) ? topic : '',
    ]));
  });
  const [files, setFiles] = useState(saved?.attachments ?? initialAttachments);
  const [language, setLanguage] = useState(saved?.language ?? '中文');
  const [mode, setMode] = useState(saved?.mode ?? '深度');
  const readOnly = locked || skipped;
  const missingFields = fields.filter(field => fieldIsRequired(field, values) && !fieldIsFilled(field, values, files));
  const missing = missingFields.length > 0;
  const allowedMaterials = !item.materials?.includes('不需要用户上传文件');
  const config = { values, attachments: files, language, mode, model };

  function submit(event) {
    event.preventDefault();
    if (readOnly || missing) return;
    if (!example) return onConfirm(config);
    const activeValues = Object.fromEntries(fields.filter(field => field.type !== 'files').map(field => [field.key, values[field.key]]));
    onConfirm({ ...config, values: activeValues });
  }

  return <form className="sp-agent-parameters sp-agent-config sp-refined-config ds-real-config" aria-label={taskMaterialsTitle}
    data-state={locked ? 'submitted' : skipped ? 'skipped' : 'open'} noValidate onSubmit={submit}>
    <header className="sp-refined-config-head">
      <div className="sp-refined-config-title ds-config-heading">
        <strong>{taskMaterialsTitle}</strong>
        <p>{example?.description ?? '核对任务要求，按需补充说明和相关文件。'}</p>
      </div>
      <StatusTag status={readOnly ? 'neutral' : 'warning'}>{locked ? '已提交' : skipped ? '已跳过' : '待确认'}</StatusTag>
    </header>
    <div className="ds-config-fields">
      {fields.map(field => field.type === 'files'
        ? <ConfigurationMaterials key={field.key} field={field} files={files} setFiles={setFiles}
          required={fieldIsRequired(field, values)} readOnly={readOnly} invalid={!readOnly && missingFields.includes(field)}/>
        : <ConfigurationField key={field.key} field={field} value={values[field.key]}
          onChange={value => setValues(previous => ({ ...previous, [field.key]: value }))}
          required={fieldIsRequired(field, values)} readOnly={readOnly}
          invalid={!readOnly && missingFields.includes(field)}/>)}
      {!example && <>
        <WorkspaceSelect label="调用模式" value={mode} options={['深度', '标准']} onChange={setMode} disabled={readOnly} showLabel/>
        <WorkspaceSelect label="输出语言" value={language} options={['中文', '英文']} onChange={setLanguage} disabled={readOnly} showLabel/>
        {allowedMaterials ? <ConfigurationMaterials field={{ label: '上传文件或背景资料', guide: item.materials }}
          files={files} setFiles={setFiles} readOnly={readOnly}/>
          : <MaterialsGuide>{item.materials}</MaterialsGuide>}
      </>}
    </div>
    <footer className="sp-parameter-foot">
      <button className="sp-button sp-button-primary ds-config-submit" type="submit" disabled={readOnly || missing}>
        {locked ? '任务配置已提交' : skipped ? '任务配置已跳过' : '确认信息并开始任务'}
      </button>
      {!readOnly && <p className="ds-config-input-status" data-missing={missing} role="status">
        {missing && <TriangleAlert size={14} strokeWidth={1.8} aria-hidden="true"/>}
        <span>{missing ? missingFields.map(missingFieldMessage).join('。') : '必填信息已补齐'}</span>
      </p>}
    </footer>
  </form>;
}
