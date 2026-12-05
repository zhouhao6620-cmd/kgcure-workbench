import { downloadText } from './catalog.js';

export function downloadConversation({ id, title, model, messages, files = [] }, format = 'markdown') {
  const name = title.replace(/[\\/:*?"<>|]/g, ' ');
  if (format === 'json') {
    const fileRecords = files.map(({ name, type, messageId }) => ({ name, type, messageId }));
    const record = { id, title, model, messages, files: fileRecords };
    downloadText(`${name}.json`, JSON.stringify(record, null, 2), 'application/json;charset=utf-8');
    return;
  }

  const sections = messages.map(message => {
    const role = message.role === 'user' ? '用户' : '助手';
    const attachments = message.attachments?.map(file => file.name) ?? [];
    const deliveries = files.filter(file => file.messageId === message.id).map(file => file.name);
    const text = message.text || message.topic || '本地任务配置与计划预览';
    return [`## ${role}`, text, attachments.length && `附件：${attachments.join('、')}`,
      deliveries.length && `交付文件：${deliveries.join('、')}`].filter(Boolean).join('\n\n');
  });
  downloadText(`${name}.md`, [`# ${title}`, ...sections].join('\n\n'));
}
