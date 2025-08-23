import Toast from 'react-native-toast-message';

export function handleSupabaseError(error: unknown, fallbackMessage: string = 'Something went wrong') {
  const message = (error as any)?.message ?? fallbackMessage;
  Toast.show({ type: 'error', text1: 'Error', text2: String(message) });
}

export function showSuccessToast(message: string, title: string = 'Success') {
  Toast.show({ type: 'success', text1: title, text2: message });
}

export default Toast;


