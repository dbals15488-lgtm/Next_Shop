import { ADMIN_EMAILS } from "@/lib/constants";

jest.mock("@/lib/firebase", () => ({
  auth: {},
}));

jest.mock("firebase/auth", () => ({
  onAuthStateChanged: jest.fn(),
  signInWithEmailAndPassword: jest.fn(),
  createUserWithEmailAndPassword: jest.fn(),
  signInWithPopup: jest.fn(),
  GoogleAuthProvider: jest.fn(),
  GithubAuthProvider: jest.fn(),
  signOut: jest.fn(),
  updateProfile: jest.fn(),
}));

import { useAuthStore } from "@/store/useAuthStore";

beforeEach(() => {
  useAuthStore.setState({ user: null, isLoading: false });
});

describe("useAuthStore", () => {
  describe("isAdmin", () => {
    it("관리자 이메일이면 true를 반환한다", () => {
      useAuthStore.setState({
        user: {
          uid: "admin-uid",
          email: ADMIN_EMAILS[0],
          name: "관리자",
          role: "admin",
          createdAt: "2024-01-01",
        },
      });
      expect(useAuthStore.getState().isAdmin()).toBe(true);
    });

    it("일반 사용자면 false를 반환한다", () => {
      useAuthStore.setState({
        user: {
          uid: "user-uid",
          email: "user@test.com",
          name: "일반유저",
          role: "buyer",
          createdAt: "2024-01-01",
        },
      });
      expect(useAuthStore.getState().isAdmin()).toBe(false);
    });

    it("로그아웃 상태면 false를 반환한다", () => {
      expect(useAuthStore.getState().isAdmin()).toBe(false);
    });
  });

  describe("setUser", () => {
    it("사용자를 설정하고 로딩 상태를 false로 변경한다", () => {
      useAuthStore.setState({ isLoading: true });
      useAuthStore.getState().setUser({
        uid: "test-uid",
        email: "test@test.com",
        name: "테스트",
        role: "buyer",
        createdAt: "2024-01-01",
      });
      expect(useAuthStore.getState().user).not.toBeNull();
      expect(useAuthStore.getState().isLoading).toBe(false);
    });

    it("null을 설정하면 로그아웃 처리된다", () => {
      useAuthStore.getState().setUser(null);
      expect(useAuthStore.getState().user).toBeNull();
      expect(useAuthStore.getState().isLoading).toBe(false);
    });
  });
});
