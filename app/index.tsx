import React, { useCallback, useMemo, useState, useRef } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Pressable,
  Text,
  TextInput,
} from "react-native";
import PostItem from "../components/PostItem";
import EmptyState from "../components/EmptyState";
import { Post } from "../lib/types";
import { usePosts } from "../hooks/usePosts";
import { useDebounce } from "../hooks/useDebounce";
import { useQueryClient, type InfiniteData } from "@tanstack/react-query";
import type { PostsPage } from "../hooks/usePosts";
import { Ionicons } from "@expo/vector-icons";
import { useUser } from "../hooks/useAuth";

// Memoized SearchBar component to prevent re-renders
const SearchBar = React.memo(
  ({
    searchQuery,
    setSearchQuery,
  }: {
    searchQuery: string;
    setSearchQuery: (text: string) => void;
  }) => (
    <View style={styles.searchContainer}>
      <View style={styles.searchInputContainer}>
        <Ionicons
          name="search"
          size={20}
          color="#666"
          style={styles.searchIcon}
        />
        <TextInput
          style={styles.searchInput}
          placeholder="Search posts... (min. 5 characters)"
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor="#999"
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="search"
          blurOnSubmit={false}
        />
        {searchQuery.length > 0 && (
          <Pressable
            onPress={() => setSearchQuery("")}
            style={styles.clearButton}
            hitSlop={8}
          >
            <Ionicons name="close-circle" size={20} color="#666" />
          </Pressable>
        )}
      </View>
      {searchQuery.length > 0 && searchQuery.length < 5 && (
        <Text style={styles.searchHint}>
          Type at least 5 characters to search
        </Text>
      )}
    </View>
  )
);

export default function Index() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "mine">("all");
  const { data: user } = useUser();
  const currentUserId = user?.id;

  console.log("FILTER : ", filter);

  // Debounce search query to prevent excessive API calls
  const debouncedSearchQuery = useDebounce(searchQuery, 1000);

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isRefetching,
    isLoading,
  } = usePosts(debouncedSearchQuery);
  const posts = useMemo(
    () => (data?.pages ?? []).flatMap((p: PostsPage) => p.items),
    [data]
  );

  const keyExtractor = useCallback((item: Post) => item.id, []);

  const renderItem = useCallback(({ item }: { item: Post }) => {
    return <PostItem post={item} />;
  }, []);

  const onRefresh = useCallback(async () => {
    await refetch();
    queryClient.setQueryData(
      ["posts", debouncedSearchQuery],
      (existing: InfiniteData<PostsPage> | undefined) => {
        if (!existing) return existing;
        return {
          pages: [existing.pages[0]],
          pageParams: [existing.pageParams[0]],
        } as InfiniteData<{
          items: Post[];
          nextCursor: { created_at: string; id: string } | null;
        }>;
      }
    );
  }, [refetch, queryClient, debouncedSearchQuery]);

  const filteredPosts = useMemo(() => {
    if (filter === "mine") {
      return posts.filter((p) => p.author_id === currentUserId);
    }
    return posts;
  }, [filter, posts, currentUserId]);

  const loadMore = useCallback(async () => {
    if (!hasNextPage || isFetchingNextPage) return;
    await fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const ListFooter = useCallback(() => {
    if (!isFetchingNextPage) return null;
    return (
      <View style={styles.footer}>
        <ActivityIndicator />
      </View>
    );
  }, [isFetchingNextPage]);

  const Separator = useCallback(() => <View style={styles.separator} />, []);

  const SegmentedControl = useCallback(
    () => (
      <View style={styles.segmentContainer}>
        <Pressable
          onPress={() => setFilter("all")}
          style={[styles.segment, filter === "all" && styles.segmentActive]}
        >
          <Text
            style={[
              styles.segmentText,
              filter === "all" && styles.segmentTextActive,
            ]}
          >
            All Posts
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setFilter("mine")}
          style={[styles.segment, filter === "mine" && styles.segmentActive]}
        >
          <Text
            style={[
              styles.segmentText,
              filter === "mine" && styles.segmentTextActive,
            ]}
          >
            My Posts
          </Text>
        </Pressable>
      </View>
    ),
    [filter]
  );

  return (
    <View style={styles.container}>
      {/* Posts List */}
      <FlatList
        data={filteredPosts}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        refreshing={isRefetching}
        onRefresh={onRefresh}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        ItemSeparatorComponent={Separator}
        ListEmptyComponent={
          isLoading ? null : (
            <View style={styles.emptyStateContainer}>
              <EmptyState />
            </View>
          )
        }
        ListFooterComponent={ListFooter}
        ListHeaderComponent={
          <View style={styles.fixedHeader}>
            <SearchBar
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
            />
            <SegmentedControl />
          </View>
        }
        contentContainerStyle={[
          styles.contentContainer,
          !isLoading &&
            filteredPosts.length === 0 &&
            styles.emptyContentContainer,
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        removeClippedSubviews
        initialNumToRender={10}
        windowSize={10}
        maxToRenderPerBatch={10}
        updateCellsBatchingPeriod={50}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  emptyStateContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 100,
  },
  contentContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchContainer: {
    marginBottom: 16,
  },
  searchInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8f9fa",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "#e9ecef",
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: "#111",
    paddingVertical: 4,
  },
  clearButton: {
    marginLeft: 8,
  },
  segmentContainer: {
    flexDirection: "row",
    backgroundColor: "#f1f1f1",
    padding: 6,
    borderRadius: 10,
    marginBottom: 0,
  },
  segment: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: "center",
  },
  segmentActive: {
    backgroundColor: "#ffffff",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 3,
  },
  segmentText: {
    color: "#555",
    fontSize: 14,
    fontWeight: "500",
  },
  segmentTextActive: {
    color: "#111",
  },
  emptyContentContainer: {
    // flexGrow: 1,
    justifyContent: "center",
  },
  separator: {
    height: 12,
  },
  footer: {
    paddingVertical: 16,
  },
  searchHint: {
    color: "#999",
    fontSize: 12,
    marginTop: 4,
    textAlign: "center",
  },
  fixedHeader: {
    paddingTop: 20,
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
});
