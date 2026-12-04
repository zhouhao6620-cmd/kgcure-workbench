import { useEffect, useRef, useState } from "react";
import { DEMO_CODE, DEMO_PHONE } from "./data.js";

export function useChannelLogin({ onLogin, onNotify }) {
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [consent, setConsent] = useState(true);
  const [errors, setErrors] = useState({});
  const [remaining, setRemaining] = useState(0);
  const phoneInput = useRef(null);
  const codeInput = useRef(null);

  useEffect(() => {
    if (!remaining) return;
    const timer = window.setTimeout(() => setRemaining(remaining - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [remaining]);

  function checkPhone() {
    if (/^1[3-9]\d{9}$/.test(phone)) return true;
    setErrors({ phone: phone ? "请输入正确的 11 位手机号码" : "请输入手机号码" });
    phoneInput.current.focus();
    return false;
  }

  function checkDemoNumber() {
    if (phone === DEMO_PHONE) return true;
    setErrors({ form: `请使用演示手机号 ${DEMO_PHONE}` });
    return false;
  }

  function requestCode() {
    if (!checkPhone() || !checkDemoNumber()) return;
    setErrors({});
    setRemaining(60);
    onNotify(`本地演示验证码 ${DEMO_CODE}`);
  }

  function submit(event) {
    event.preventDefault();
    if (!checkPhone() || !checkDemoNumber()) return;
    if (code !== DEMO_CODE) {
      setErrors({ code: code ? "验证码不正确" : "请输入短信验证码" });
      codeInput.current.focus();
      return;
    }
    if (!consent) {
      setErrors({ form: "请阅读并勾选同意《数愈渠道合作伙伴推广协议》" });
      return;
    }
    onLogin();
  }

  function updatePhone(value) {
    setPhone(value.replace(/\D/g, "").slice(0, 11));
    setErrors({});
  }

  function updateCode(value) {
    setCode(value.replace(/\D/g, "").slice(0, 6));
    setErrors({});
  }

  return { phone, code, consent, setConsent, errors, remaining, phoneInput, codeInput, requestCode, submit, updatePhone, updateCode };
}
