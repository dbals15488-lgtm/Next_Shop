"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  updateProfile,
  updatePassword,
  EmailAuthProvider,
  reauthenticateWithCredential,
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useAuthStore } from "@/store/useAuthStore";
import styles from "./page.module.css";

export default function EditProfilePage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);

  const [name, setName] = useState(user?.name || "");
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");

  const [nameMsg, setNameMsg] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  const [nameSaving, setNameSaving] = useState(false);
  const [pwSaving, setPwSaving] = useState(false);

  if (!user) {
    return (
      <div className={styles.container}>
        <p className={styles.empty}>로그인이 필요합니다</p>
      </div>
    );
  }

  async function handleNameUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setNameMsg("이름을 입력해주세요.");
      return;
    }
    if (name.trim() === user!.name) {
      setNameMsg("변경사항이 없습니다.");
      return;
    }

    setNameSaving(true);
    setNameMsg("");
    try {
      const fbUser = auth.currentUser;
      if (!fbUser) throw new Error("인증 정보를 찾을 수 없습니다.");
      await updateProfile(fbUser, { displayName: name.trim() });
      setUser({ ...user!, name: name.trim() });
      setNameMsg("이름이 변경되었습니다.");
    } catch (err: unknown) {
      const error = err as { message?: string };
      setNameMsg(error.message || "이름 변경에 실패했습니다.");
    } finally {
      setNameSaving(false);
    }
  }

  async function handlePasswordUpdate(e: React.FormEvent) {
    e.preventDefault();
    setPwMsg("");

    if (!currentPw) {
      setPwMsg("현재 비밀번호를 입력해주세요.");
      return;
    }
    if (newPw.length < 6) {
      setPwMsg("새 비밀번호는 6자 이상이어야 합니다.");
      return;
    }
    if (newPw !== confirmPw) {
      setPwMsg("새 비밀번호가 일치하지 않습니다.");
      return;
    }

    setPwSaving(true);
    try {
      const fbUser = auth.currentUser;
      if (!fbUser || !fbUser.email) throw new Error("인증 정보를 찾을 수 없습니다.");

      const credential = EmailAuthProvider.credential(fbUser.email, currentPw);
      await reauthenticateWithCredential(fbUser, credential);
      await updatePassword(fbUser, newPw);

      setCurrentPw("");
      setNewPw("");
      setConfirmPw("");
      setPwMsg("비밀번호가 변경되었습니다.");
    } catch (err: unknown) {
      const error = err as { code?: string; message?: string };
      if (error.code === "auth/wrong-password" || error.code === "auth/invalid-credential") {
        setPwMsg("현재 비밀번호가 올바르지 않습니다.");
      } else {
        setPwMsg(error.message || "비밀번호 변경에 실패했습니다.");
      }
    } finally {
      setPwSaving(false);
    }
  }

  return (
    <div className={styles.container}>
      <Link href="/mypage" className={styles.backLink}>← 마이페이지</Link>
      <h1 className={styles.title}>정보 수정</h1>

      {/* 기본 정보 */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>기본 정보</h2>
        <div className={styles.infoRow}>
          <span className={styles.infoLabel}>이메일</span>
          <span className={styles.infoValue}>{user.email}</span>
        </div>
        <form onSubmit={handleNameUpdate} className={styles.form}>
          <div className={styles.formGroup}>
            <label className={styles.label}>이름(닉네임)</label>
            <div className={styles.inputRow}>
              <input
                className={styles.input}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="이름을 입력하세요"
                maxLength={20}
              />
              <button type="submit" className={styles.saveBtn} disabled={nameSaving}>
                {nameSaving ? "저장 중..." : "변경"}
              </button>
            </div>
          </div>
          {nameMsg && (
            <p className={`${styles.msg} ${nameMsg.includes("변경되었습니다") ? styles.msgSuccess : styles.msgError}`}>
              {nameMsg}
            </p>
          )}
        </form>
      </section>

      {/* 비밀번호 변경 */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>비밀번호 변경</h2>
        <form onSubmit={handlePasswordUpdate} className={styles.form}>
          <div className={styles.formGroup}>
            <label className={styles.label}>현재 비밀번호</label>
            <input
              className={styles.input}
              type="password"
              value={currentPw}
              onChange={(e) => setCurrentPw(e.target.value)}
              placeholder="현재 비밀번호"
            />
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label}>새 비밀번호</label>
            <input
              className={styles.input}
              type="password"
              value={newPw}
              onChange={(e) => setNewPw(e.target.value)}
              placeholder="6자 이상"
              minLength={6}
            />
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label}>새 비밀번호 확인</label>
            <input
              className={styles.input}
              type="password"
              value={confirmPw}
              onChange={(e) => setConfirmPw(e.target.value)}
              placeholder="새 비밀번호 재입력"
            />
          </div>
          {pwMsg && (
            <p className={`${styles.msg} ${pwMsg.includes("변경되었습니다") ? styles.msgSuccess : styles.msgError}`}>
              {pwMsg}
            </p>
          )}
          <button type="submit" className={styles.submitBtn} disabled={pwSaving}>
            {pwSaving ? "변경 중..." : "비밀번호 변경"}
          </button>
        </form>
      </section>

      <button onClick={() => router.push("/mypage")} className={styles.backBtn}>
        돌아가기
      </button>
    </div>
  );
}
