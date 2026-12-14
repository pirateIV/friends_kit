import { createSlice } from "@reduxjs/toolkit";

// The signup form's draft. Passwords are kept in memory only.
const emptyUser = {
  email: "",
  password: "",
  firstName: "",
  lastName: "",
  profilePic: "",
  confirmPassword: "",
  accountType: "",
};

const save = ({ password, confirmPassword, ...rest }) =>
  localStorage.setItem("user", JSON.stringify(rest));

const initialState = {
  user: { ...emptyUser, ...JSON.parse(localStorage.getItem("user")) },
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setAcctType(state, action) {
      state.user.accountType = action.payload;
      save(state.user);
    },
    setUserInfo(state, action) {
      Object.assign(state.user, action.payload);
      save(state.user);
    },
    setUserPassword(state, action) {
      Object.assign(state.user, action.payload);
    },
    setProfileUpload(state, action) {
      state.user.profilePic = action.payload;
      save(state.user);
    },
    deleteUserFromStorage(state) {
      localStorage.removeItem("user");
      state.user = emptyUser;
    },
  },
});

export const {
  setAcctType,
  setUserInfo,
  setUserPassword,
  setProfileUpload,
  deleteUserFromStorage,
} = userSlice.actions;
export const getUserInfo = (state) => state.user.user;

export default userSlice.reducer;
