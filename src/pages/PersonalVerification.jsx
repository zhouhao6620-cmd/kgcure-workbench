import { useState } from 'react';
import {
  Building2, ClipboardCheck, Eye, EyeOff, FlaskConical, Gift, GraduationCap, Hospital, LockKeyhole, Microscope, Upload,
} from 'lucide-react';
import { Button, IconButton } from '../design-preview/components.jsx';
import { WorkspaceSelect } from '../design-system/WorkspaceSelect.jsx';
import './personal-verification.css';

const ORGANIZATIONS = [
  ['高等院校', GraduationCap], ['医疗机构', Hospital], ['科研机构', Microscope],
  ['药械企业', FlaskConical], ['其他', Building2],
];

const ROLES = {
  硕博士: ['硕士研究生', '博士研究生'],
  临床医生: ['住院医师', '主治医师', '副主任医师', '主任医师', '科室副主任', '科室主任'],
  高校教师: ['讲师', '副教授', '教授'],
  科研人员: ['研究助理', '助理研究员', '副研究员', '研究员'],
  博士后: ['博士后研究人员'],
  企业研发人员: ['研发人员', '研发专家', '研发负责人'],
  其他: ['本科生', '其他科研身份'],
};

const MAX_FILE_SIZE = 10 * 1024 * 1024;

export function PersonalVerification({ onSubmit }) {
  const [organization, setOrganization] = useState('其他');
  const [role, setRole] = useState('');
  const [roleDetail, setRoleDetail] = useState('');
  const [proofName, setProofName] = useState('');
  const [showId, setShowId] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState(null);

  function chooseProof(file) {
    if (!file) return;
    if (!/\.(jpe?g|png|pdf)$/i.test(file.name)) {
      setError({ field: 'proof', message: '请选择 JPG、PNG 或 PDF 文件。' });
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setError({ field: 'proof', message: '文件大小不能超过 10 MB。' });
      return;
    }
    setProofName(file.name);
    setError(current => current?.field === 'proof' ? null : current);
  }

  function submit(event) {
    event.preventDefault();
    const { elements } = event.currentTarget;
    const realName = elements.realName.value.trim();
    const idNumber = elements.idNumber.value.trim();
    onSubmit({
      realName: realName ? Array.from(realName)[0] + '*' : '',
      idNumber: idNumber ? idNumber[0] + '*'.repeat(Math.max(0, idNumber.length - 2)) + idNumber.at(-1) : '',
      organization: [organization, elements.institutionName.value.trim()].filter(Boolean).join(' · '),
      role: [role, roleDetail].filter(Boolean).join(' · '),
    });
  }

  return <div className="view verification-view">
    <header className="acct-head verification-head">
      <h1>完成个人认证</h1>
      <p className="verification-reward"><Gift size={16} aria-hidden="true" />认证完成后即可领取1000积分</p>
    </header>

    <form className="verification-form" onSubmit={submit} noValidate autoComplete="off">
      <section className="verification-section" aria-labelledby="verification-organization">
        <div className="verification-section-heading">
          <h2 id="verification-organization">请选择所属机构</h2><span>选填</span>
        </div>
        <div className="verification-organizations" role="group" aria-label="机构类型">
          {ORGANIZATIONS.map(([label, Icon]) => <button key={label} type="button" aria-pressed={organization === label}
            onClick={() => setOrganization(value => value === label ? '' : label)}>
            <Icon size={19} strokeWidth={1.65} aria-hidden="true" /><span>{label}</span>
          </button>)}
        </div>
        <div className="sp-field verification-field verification-institution">
          <input name="institutionName" aria-label="机构名称" placeholder="请输入机构全称" maxLength={80} />
        </div>
      </section>

      <section className="verification-section" aria-labelledby="verification-role">
        <div className="verification-section-heading">
          <h2 id="verification-role">你的科研身份</h2><span>选填</span>
        </div>
        <div className="verification-fields">
          <WorkspaceSelect clearable label="身份类别" value={role} placeholder="请选择身份类别"
            options={Object.keys(ROLES)} onChange={value => {
              if (value === role) return;
              setRole(value);
              setRoleDetail('');
            }} />
          <WorkspaceSelect clearable label="具体身份" value={roleDetail}
            placeholder={role ? '请选择具体身份' : '请先选择身份类别'} disabled={!role}
            options={ROLES[role] ?? []} onChange={setRoleDetail} />
        </div>
      </section>

      <section className="verification-section" aria-labelledby="verification-proof">
        <div className="verification-section-heading">
          <h2 id="verification-proof">证明材料</h2><span>选填</span>
        </div>
        <div className="verification-proof">
          <label className="verification-upload" data-drag-over={dragOver}
            onDragOver={event => { event.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={event => { event.preventDefault(); setDragOver(false); chooseProof(event.dataTransfer.files[0]); }}>
            <input id="verification-proof-file" type="file" name="proof" className="sp-visually-hidden" aria-label="证明材料"
              accept=".jpg,.jpeg,.png,.pdf"
              aria-describedby={`verification-proof-help${proofName ? ' verification-proof-filename' : ''}${error?.field === 'proof' ? ' verification-error-proof' : ''}`}
              aria-invalid={error?.field === 'proof' || undefined}
              onChange={event => { chooseProof(event.target.files[0]); event.target.value = ''; }} />
            <span className="verification-upload-action"><Upload size={17} aria-hidden="true" />{proofName ? '更换证明文件' : '选择或拖入证明文件'}</span>
            <small id="verification-proof-help">学生证、执业证、职称或在职证明 · JPG / PNG / PDF · 不超过 10 MB</small>
            {proofName && <span id="verification-proof-filename" className="verification-file-name">{proofName}</span>}
          </label>
          {error?.field === 'proof' && <small id="verification-error-proof" className="verification-error" role="alert">{error.message}</small>}
        </div>
      </section>

      <section className="verification-section" aria-labelledby="verification-real-name">
        <div className="verification-section-heading">
          <h2 id="verification-real-name">实名认证</h2><span>选填</span>
        </div>
        <div className="verification-fields">
          <div className="sp-field verification-field">
            <input name="realName" aria-label="姓名" placeholder="请输入姓名" maxLength={50} />
          </div>
          <div className="sp-field verification-field">
            <div className="verification-id-control">
              <input name="idNumber" aria-label="身份证号" type={showId ? 'text' : 'password'}
                placeholder="请输入身份证号" maxLength={18} />
              <IconButton label={showId ? '隐藏身份证号' : '显示身份证号'} onClick={() => setShowId(value => !value)}>
                {showId ? <EyeOff size={17} aria-hidden="true"/> : <Eye size={17} aria-hidden="true"/>}
              </IconButton>
            </div>
          </div>
        </div>
        <p className="verification-privacy"><LockKeyhole size={14} aria-hidden="true"/><span>根据相关法律法规政策，需要您完成实名认证，认证信息不会公开展示</span></p>
      </section>

      <div className="verification-actions verification-actions-end">
        <Button variant="primary" type="submit"><ClipboardCheck size={16} aria-hidden="true" />确认信息，提交认证</Button>
      </div>
    </form>
  </div>;
}

