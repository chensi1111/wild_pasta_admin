import { Create, SimpleForm, TextInput, required,maxLength,useNotify,useRedirect } from "react-admin";

const validateAccount = (value: string) => {
  const accountRegex = /^[a-zA-Z0-9_]{4,20}$/;
  if (!accountRegex.test(value))
    return "須為4~20字元之英文數字";
  return undefined;
};
const validatePassword = (value: string) => {
  const passwordRegex = /^(?=.*[A-Za-z]).{8,}$/;
  if (!passwordRegex.test(value))
    return "至少8個字元之英文數字且包含至少一個英文字母";
  return undefined;
};
const validateEmail = (value: string) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(value))
    return "格式錯誤";
  return undefined;
};
const validatePhone = (value: string) => {
  const phoneRegex = /^(09\d{8}|0\d{1,3}-?\d{6,8})$/;
  if (value && !phoneRegex.test(value))
    return "格式錯誤";
  return undefined;
};
export const UserCreate = () => {
  const notify = useNotify();
   const redirect = useRedirect();
  return (
  <Create title="新增用戶"
  mutationOptions={{
      onSuccess: () => {notify('新增成功', { type: 'success' });redirect('/users')},
      onError: (error) => notify(`新增失敗: ${error.message}`, { type: 'error' }),
    }}
    >
    <SimpleForm mode="onChange">
      <TextInput source="account" label="帳號"  validate={[required('必填'),validateAccount]} />
      <TextInput source="password" label="密碼"  validate={[required('必填'),validatePassword]} />
      <TextInput source="name" label="姓名"  validate={[required('必填'),maxLength(20, "最多20個字")]} />
      <TextInput source="email" label="信箱"  validate={[required('必填'),validateEmail]} />
      <TextInput source="phone" label="手機" validate={validatePhone}/>
    </SimpleForm>
  </Create>
  )
};