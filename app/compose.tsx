import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ActivityIndicator,
  Alert,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
} from "react-native";
import { composePostSchema } from "../lib/validations";
import { useCreatePost } from "../hooks/useMutatePost";
import { handleSupabaseError, showSuccessToast } from "../lib/toast";

export default function Compose() {
  const schema = useMemo(() => composePostSchema, []);
  const createPost = useCreatePost();

  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);

  const remaining = Math.max(0, 280 - text.length);

  const handleSubmit = async () => {
    const result = schema.safeParse({ text });
    if (!result.success) {
      const first = result.error.issues[0]?.message ?? "Invalid input";
      setError(first);
      return;
    }
    setError(null);
    try {
      await createPost.mutateAsync({ content: result.data.text });
      showSuccessToast("Post created Successfully", "Post Created");
      setText("");
    } catch (e: unknown) {
      handleSupabaseError(e, "Failed to create post");
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View style={styles.card}>
          <Text style={styles.title}>New Post</Text>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="What's happening?"
            style={styles.input}
            multiline
            maxLength={280}
            textAlignVertical="top"
          />
          <View style={styles.metaRow}>
            <Text style={styles.counter}>{remaining}</Text>
            {error ? <Text style={styles.error}>{error}</Text> : null}
          </View>
          <Pressable
            onPress={handleSubmit}
            disabled={createPost.isPending}
            style={({ pressed }) => [
              styles.button,
              pressed && !createPost.isPending && styles.buttonPressed,
              createPost.isPending && styles.buttonDisabled,
            ]}
          >
            {createPost.isPending ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Post</Text>
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#fff",
  },
  card: {
    borderWidth: 1,
    borderColor: "#e5e5e5",
    borderRadius: 12,
    padding: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 12,
    color: "#111",
  },
  input: {
    minHeight: 120,
    borderWidth: 1,
    borderColor: "#e5e5e5",
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    color: "#111",
  },
  metaRow: {
    marginTop: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  counter: {
    color: "#666",
    fontSize: 12,
  },
  error: {
    color: "#e11d48",
    fontSize: 12,
  },
  button: {
    marginTop: 12,
    backgroundColor: "#111827",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  buttonPressed: {
    opacity: 0.9,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
