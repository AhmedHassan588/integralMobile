
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  Switch,
  View,
  BackHandler,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { getSocket, initializeSocket } from '../../services/socket';

import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from 'react-native-responsive-screen';
import ConclaveInfo from '../../components/ConclaveInfo';

import MediaIcon from '../../Svg Components/MediaIcon';
import ChatBubble from '../../components/ChatBubble';
import HeaderWithProfile from '../../components/HeaderWithProfile';
import MessageInputBar from '../../components/MessageInputBar';
import moment from 'moment';
import { Modalize } from 'react-native-modalize';

import { fetchChatMessages } from '../../redux/slice/chatMessagesSlice';
import LightThemes from '../../theme/color';
import MessagesIcon from '../../Svg Components/MessagesIcon';
import ForwardedIcon from '../../Svg Components/ForwardedIcon';
import SavedSmallIcon from '../../Svg Components/SavedSmallIcon';
import MarkUnreadIcon from '../../Svg Components/MarkUnreadIcon';
import ClockIcon from '../../Svg Components/ClockIcon';
import NotificationsIcon from '../../Svg Components/NotificationsIcon';
import LinkIcon from '../../Svg Components/LinkIcon';
import TextIcon from '../../Svg Components/TextIcon';
import PinIcon from '../../Svg Components/PinIcon';
import { formatDateTime } from '../../services/globleServices';
import TrashIcon from '../../Svg Components/TrashIcon';

const ChatScreen = () => {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);

  const [selectedMessage, setSelectedMessage] = useState(null);
  const modalizeRef = useRef(null);

  const [replyMessage, setReplyMessage] = useState(null);
  const [myID, setmyID] = useState(null);
  const route = useRoute();
  const { userData } = route.params;
  const navigation = useNavigation();
  const dispatch = useDispatch();

  const [showToggle, setShowToggle] = useState(false);
  const [isEnabled, setIsEnabled] = useState(userData?.toggle || false);
  console.log('sdafasdfcas', userData?.toggle);
  const flatListRef = useRef(null);
  const { id } = userData;
  console.log('sdfcadsfcas', id);
  const { theme } = useSelector(state => state.theme);
  const {
    data: chatMessages,
    loading,
    error,
  } = useSelector(state => state.chatMessages);

  const [replyingTo, setReplyingTo] = useState(null);

  const profileImageUri = { uri: userData?.avatar };
  const [selectedMessageId, setSelectedMessageId] = useState(null);

  const handleLongPress = message => {
    setSelectedMessage(message);
    modalizeRef.current?.open();
  };
  console.log('jjhjh', messages);

  const scrollToMessage = targetId => {
    const index = messages.findIndex(msg => msg.id === targetId);
    if (index !== -1 && flatListRef.current) {
      setSelectedMessageId(targetId);
      flatListRef.current.scrollToIndex({ index, animated: true });

      setTimeout(() => setSelectedMessageId(null), 1000);
    }
  };

  // Function to handle robo icon press
  const handleRoboPress = () => {
    setShowToggle(!showToggle);
  };

  // Function to toggle switch
  const toggleSwitch = async () => {
    const socket = await getSocket();
    const newState = !isEnabled;
    setIsEnabled(newState);
    setShowToggle(false);

    const ids = JSON.stringify({
      conversationId: id,
    });

    // If the switch is turned off, hide the toggle
    if (!newState) {
      setShowToggle(false);
      socket.emit('service:toggle', ids);
      console.log('ewfdcwedcwsd', ids);
    }
    if (newState) {
      // Emit only when turned ON
      console.log('asfdasca');

      // socket.emit("service:toggle");
      socket.emit('service:toggle', ids);
    }
  };

  const sendMesg = () => {
    console.log('conect set');
    const socket = getSocket(); // make sure socket is initialized and connected

    if (!socket || !socket.connected) {
      console.log('⚠️ Socket not connected');
      return;
    }

    const messageBody = JSON.stringify({
      conversationId: id,
      senderId: myID,
      // parentMessageId: replyingTo?.id || null,
      ...(replyingTo?.id ? { parentMessageId: replyingTo.id } : {}),
      content: message,
      forwarded: false,
      attachments: [],
      associations: [],
    });
    const messageObj = {
      conversationId: id,
      senderId: myID,
      // parentMessageId: replyingTo?.id || null,
      ...(replyingTo?.id ? { parentMessageId: replyingTo.id } : {}),
      content: message,
      forwarded: false,
      attachments: [],
      associations: [],
      ...(replyingTo?.content
        ? {
            parentMessage: {
              // id: replyingTo?.id || null,
              id: 123,
              content: replyingTo?.content || null,
              sender: {
                id: replyingTo?.id,
                displayName: replyingTo?.sender?.displayName,
              },
            },
          }
        : {}),

      // ...(replyingTo?.sender?.displayName ? {parentMessage:{parentMessage:{
      //   sender:{
      //     displayName:replyingTo?.sender?.displayName
      //   }
      // }}}:{}),
      sentAt: new Date().toISOString(),
      // replyMessage
      // item?.parentMessage?.content
      // parentName={item?.parentMessage?.sender?.displayName}
    };

    socket.emit('service:message', messageBody);
    console.log('✅ Message sent:11111', messageBody);

    setMessages(prevMessages => [...prevMessages, messageObj]);
  };

  console.log('sdfsdfsdfsafs', replyingTo);
  console.log('sadfcasdcasdcsa', messages);
  // useEffect(() => {
  //   const setupSocket = async () => {
  //     const dataaa = await AsyncStorage.getItem('currentUser');
  //     // console.log("sdgfsdfs",dataaa)
  //     // setMeriID(dataaa?.id);

  //      if (dataaa) {
  //     const parsedUser = JSON.parse(dataaa);
  //     setmyID(parsedUser?.id?.toString());
  //   }
  //     const socket = await initializeSocket();

  //     socket.on('connect', () => {
  //       console.log('✅ Connected to socket server');
  //     });

  //     socket.on('connect_error', (err) => {
  //       console.log('❌ Socket connection error:', err.message);
  //     });
  //   };

  //   setupSocket();
  // }, []);

  // useEffect(() => {
  //   const socket = getSocket();

  //   // 📥 Ye sirf ek baar setup hota hai
  //   // socket.on('service:message', (data) => {
  //   //   console.log('📥 Message received:', data);
  //   //   // setMessages((prevMessages) => [...prevMessages, data]);
  //   //   console.log('📥 Naya message:',  data);
  //   // });
  //   // console.log('Message received:', data);
  //   //   console.log('Naya message:', data);
  //   //   setMessages((prevMessages) => [...prevMessages, data]);
  //   if (!socket || !socket.connected) {
  //     console.log('⚠️ Socket not connected');
  //     Alert.alert("socket not connect")
  //     return;
  //   }
  //   // if (socket) {

  //     socket.on('service:message', (data) => {
  //       console.log('📥 Message received:', data);
  //       console.log('📥 Naya message:', data);
  //       setMessages((prevMessages) => [...prevMessages, data]);
  //       setTimeout(() => {
  //         flatListRef.current?.scrollToEnd({ animated: true });
  //       }, 100);
  //     });
  //   // }else {
  //   //   console.log('Socket not initialized yet');
  //   // }
  //   // Cleanup jab component unmount hota hai
  //   return () => {
  //     socket.off('service:message');
  //   };
  // }, []);

  useEffect(() => {
    const setupSocket = async () => {
      const dataaa = await AsyncStorage.getItem('currentUser');
      if (dataaa) {
        const parsedUser = JSON.parse(dataaa);
        setmyID(parsedUser?.id?.toString());
      }

      const socket = await initializeSocket();

      socket.on('connect', () => {
        console.log('✅ Connected to socket server');

        // Socket connect hone ke baad listener add karo
        socket.on('service:message', data => {
          // console.log("sdcdsacds",data?.conversationId , "awefdawsfca",id)

          // console.log('📥 Message received:', data);
          if (data?.conversationId === id) {
            setMessages(prev => [...prev, data]);
            setTimeout(() => {
              flatListRef.current?.scrollToEnd({ animated: true });
            }, 100);
          } else {
            console.log('❌ Ignored message - conversationId not matched');
          }
        });
        socket.on('service:toggle', data => {
          // console.log('🔄 Toggle event received from server', data);
          setIsEnabled(data); // Flip the toggle state
        });
      });
      console.log('dsfaesdfcas', isEnabled);
      socket.on('connect_error', err => {
        console.log('❌ Socket connection error:', err.message);
      });
    };

    setupSocket();

    // Cleanup
    return () => {
      const socket = getSocket();
      if (socket) {
        socket.off('service:message');
      }
    };
  }, []);

  //  Fetch messages on mount
  useEffect(() => {
    const checkTokenAndFetch = async () => {
      const token = await AsyncStorage.getItem('token');
      console.log('Token in ChatScreen:', token);
      if (token) {
        const res = await dispatch(fetchChatMessages(id)).unwrap();
        console.log('dsfsfsdfsf', res.result);
        setMessages(res?.result);
      } else {
        console.log('No token found in ChatScreen');
      }
    };
    checkTokenAndFetch();
  }, [dispatch]);

  //  Scroll on keyboard open
  useEffect(() => {
    const keyboardShow = Keyboard.addListener('keyboardDidShow', () => {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    });

    return () => {
      keyboardShow.remove();
    };
  }, []);

  // const formatDateTime = isoString => {
  //   const date = new Date(isoString);
  //   return `${date.toLocaleDateString()} ${date.toLocaleTimeString([], {
  //     hour: '2-digit',
  //     minute: '2-digit',
  //   })}`;
  // };
  // const formatDateTime = (isoString) => {
  //   const date = new Date(isoString);
  //   const now = new Date();

  //   const isToday = date.toDateString() === now.toDateString();

  //   // Yesterday check
  //   const yesterday = new Date();
  //   yesterday.setDate(now.getDate() - 1);
  //   const isYesterday = date.toDateString() === yesterday.toDateString();

  //   // Same week check
  //   const startOfWeek = new Date(now);
  //   startOfWeek.setDate(now.getDate() - now.getDay()); // Sunday as start
  //   startOfWeek.setHours(0, 0, 0, 0);
  //   const isThisWeek = date >= startOfWeek;

  //   if (isToday) {
  //     // Just show time
  //     return date.toLocaleTimeString([], {
  //       hour: "2-digit",
  //       minute: "2-digit",
  //     });
  //   } else if (isYesterday) {
  //     return "Yesterday";
  //   } else if (isThisWeek) {
  //     // Show day name (Mon, Tue, etc.)
  //     return date.toLocaleDateString("en-US", { weekday: "long" });
  //   } else {
  //     // Show normal date
  //     return date.toLocaleDateString("en-US", {
  //       day: "2-digit",
  //       month: "2-digit",
  //       year: "numeric",
  //     });
  //   }
  // };

  //  Format API messages for FlatList
  // const formattedMessages =
  //   chatMessages
  //     ?.filter(msg => msg?.conversationId === userData?.conversationId) // Filter based on conversation
  //     ?.map((msg, index) => ({
  //       id: index.toString(),
  //       isSender: msg.senderId === userData?.currentUserId,
  //       userName: msg.senderName || 'User',
  //       avatarUri: userData.avatar,
  //       message: msg.content,
  //       forwarded: msg.forwarded,
  //       replyTo: msg.replyTo || null,
  //       timeAgo: 'Just now',
  //     })) || [];
  // // console.log('newData',newData)
  // console.log('formattedMessages', formattedMessages);
  console.log('chatMessagsdfcsdces', chatMessages);
  const formatDate = dateString => {
    return moment(dateString).format('MMM Do'); // "May 26th"
  };

  useEffect(() => {
    const backAction = () => {
      navigation.navigate('MainTabs'); // replace 'Home' with your home screen name
      return true; // prevent default back action
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction,
    );

    return () => backHandler.remove();
  }, [navigation]);
  return (
    <SafeAreaView style={styles(theme).safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles(theme).keyboardAvoiding}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
      >
        <View style={styles(theme).container}>
          <HeaderWithProfile
            imageUri={require('../../assets/images/conclave.png')}
            userName={userData?.name}
            onContentClick={() => navigation.navigate('GroupDetails', { id })}
            lastSeen={`Last seen at ${userData?.time}`}
            onBackPress={() => navigation.navigate('MainTabs')}
            onRoboPress={handleRoboPress}
            showStars={isEnabled}
          />

          {/* <ConclaveInfo
            theme={theme}
            groupName={userData?.name || 'Product_Design'}
            description="Global Center created this channel Apr 6th, 2025. This is the very beginning of the #product_design channel."
          /> */}

          {/* Toggle for Autonomous Response - Only show when showToggle is true */}
          {showToggle && (
            <View style={styles(theme).toggleContainer}>
              <View style={styles(theme).toggleContent}>
                <Text style={styles(theme).toggleLabel}>
                  Autonomous Response
                </Text>
                <Switch
                  trackColor={{ false: theme.gray, true: theme.primaryButton }}
                  thumbColor={isEnabled ? theme.white : theme.white}
                  ios_backgroundColor={theme.gray}
                  onValueChange={toggleSwitch}
                  value={isEnabled}
                  style={styles(theme).switch}
                />
              </View>
            </View>
          )}

          {/* Message List */}

          <FlatList
            data={messages}
            ref={flatListRef}
            onContentSizeChange={() =>
              flatListRef.current?.scrollToEnd({ animated: true })
            }
            onLayout={() =>
              flatListRef.current?.scrollToEnd({ animated: true })
            }
            keyExtractor={(item, index) =>
              item.id?.toString() || index.toString()
            }
            renderItem={({ item }) => (
              <ChatBubble
                avatarUri={
                  'https://thumbs.dreamstime.com/b/default-avatar-profile-vector-user-profile-default-avatar-profile-vector-user-profile-profile-179376714.jpg '
                } //userData.avatar
                isSender={item?.senderId?.toString() === myID}
                replyTo={item?.parentMessageId || null}
                // isSender={item.senderId === meriID}
                // isSender={item.senderId === userData.id}

                userName={
                  item?.senderId === myID ? 'You' : item?.sender?.displayName
                }
                parentMessage={item?.parentMessage?.content}
                parentName={item?.parentMessage?.sender?.displayName}
                message={item?.content}
                forwarded={item?.forwarded}
                timeAgo={formatDateTime(item?.sentAt)}
                onSwipeReply={() => setReplyingTo(item)}
                onLongPress={() => handleLongPress(item)}
                onScroll={() => scrollToMessage(item.parentMessageId)}
                messageId={item.id}
                selectedMessageId={selectedMessageId}
              />
            )}
            contentContainerStyle={styles(theme).scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="always"
            ListHeaderComponent={
              <>
                {/* // <ProfileHeader
              //   imageUri={{ uri: userData?.avatar }}
              //   userName={userData?.name}
              //   designation={userData?.role || 'Co-Founder'}
              // /> */}
                <ConclaveInfo
                  theme={theme}
                  groupName={userData?.name || 'Product_Design'}
                  description="Global Center created this channel Apr 6th, 2025. This is the very beginning of the #product_design channel."
                />
                <View style={styles(theme).dateDivider}>
                  <View style={styles(theme).line} />
                  <Text style={styles(theme).dateText}>
                    {formatDate(userData?.time)}
                  </Text>
                  <View style={styles(theme).line} />
                </View>
              </>
            }
          />
          {/*  Reply Preview */}
          {replyingTo && (
            <View style={styles(theme).replyPreviewContainer}>
              <View style={styles(theme).replyContent}>
                <View style={styles(theme).replyLine} />
                <View style={styles(theme).replyTexts}>
                  <Text style={styles(theme).replyingToLabel}>
                    Replying to {replyingTo?.sender?.displayName || 'message'}
                  </Text>

                  {replyingTo.images?.length > 0 ? (
                    <View
                      style={{ flexDirection: 'row', alignItems: 'center' }}
                    >
                      <MediaIcon
                        width={wp(4)}
                        height={wp(4)}
                        fill={theme.primaryButton}
                        style={{ marginRight: wp(1.5) }}
                      />
                      <Text style={styles(theme).replyingToMessage}>
                        <Text style={styles(theme).boldText}>
                          {replyingTo.images.length} image
                          {replyingTo.images.length > 1 ? 's' : ''}
                        </Text>
                        {replyingTo.message ? ` • ${replyingTo.message}` : ''}
                      </Text>
                    </View>
                  ) : (
                    <Text
                      style={styles(theme).replyingToMessage}
                      numberOfLines={3}
                    >
                      {replyingTo.content || '[Image]'}
                    </Text>
                  )}
                </View>
                <TouchableOpacity onPress={() => setReplyingTo(null)}>
                  <Text style={styles(theme).closeReply}>✕</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/*  Input Bar */}
          <MessageInputBar
            avatarUri={
              'https://thumbs.dreamstime.com/b/default-avatar-profile-vector-user-profile-default-avatar-profile-vector-user-profile-profile-179376714.jpg'
            }
            message={message}
            setMessage={setMessage}
            onSendPress={() => {
              if (message.trim() === '') return;

              setMessage('');
              setReplyingTo(null);

              setTimeout(() => {
                flatListRef.current?.scrollToEnd({ animated: true });
              }, 1000);
              sendMesg();
            }}
          />

          {/* Modalize */}
          <Modalize
            ref={modalizeRef}
            adjustToContentHeight={false}
            modalHeight={hp('60%')}
            withHandle={false}
            modalStyle={styles(theme).modal}
          >
            <View style={styles(theme).modalContent}>
              <View style={styles(theme).emojiRow}>
                <Text style={styles(theme).emoji}>👍</Text>
                <Text style={styles(theme).emoji}>❤️</Text>
                <Text style={styles(theme).emoji}>😊</Text>
                <Text style={styles(theme).emoji}>😢</Text>
                <Text style={styles(theme).emoji}>😡</Text>
                <Text style={styles(theme).emoji}>😂</Text>
              </View>

              <View style={styles(theme).modalActionRow}>
                <View style={styles(theme).actionItem}>
                  <MessagesIcon width={30} height={30} />
                  <Text style={styles(theme).actionLabel}>Reply</Text>
                </View>

                <View style={styles(theme).actionItem}>
                  <ForwardedIcon width={30} height={30} />
                  <Text style={styles(theme).actionLabel}>Forwarded</Text>
                </View>

                <View style={styles(theme).actionItem}>
                  <SavedSmallIcon width={30} height={30} />
                  <Text style={styles(theme).actionLabel}>Saved</Text>
                </View>
              </View>

              <View style={styles(theme).modalList}>
                <View style={styles(theme).modalListItem}>
                  <MarkUnreadIcon width={20} height={20} />
                  <Text style={styles(theme).modalListItemText}>
                    Mark Unread
                  </Text>
                </View>

                <View style={styles(theme).modalListItem}>
                  <ClockIcon width={20} height={20} />
                  <Text style={styles(theme).modalListItemText}>Remind Me</Text>
                </View>

                <View style={styles(theme).modalListItem}>
                  <NotificationsIcon width={20} height={20} />
                  <Text style={styles(theme).modalListItemText}>
                    Get reply notifications
                  </Text>
                </View>

                <View style={styles(theme).modalListItem}>
                  <LinkIcon width={20} height={20} />
                  <Text style={styles(theme).modalListItemText}>
                    Copy link to message
                  </Text>
                </View>

                <View style={styles(theme).modalListItem}>
                  <TextIcon width={20} height={15} />
                  <Text style={styles(theme).modalListItemText}>
                    Copy all text
                  </Text>
                </View>

                <View style={styles(theme).modalListItem}>
                  <PinIcon width={20} height={20} />
                  <Text style={styles(theme).modalListItemText}>
                    Pin to conversation
                  </Text>
                </View>

                <View style={styles(theme).modalListItem}>
                  <TrashIcon width={20} height={20} color="#F03E22" />
                  <Text
                    style={[
                      styles(theme).modalListItemText,
                      { color: '#F03E22' },
                    ]}
                  >
                    <Text style={{ fontWeight: 'bold' }}>Delete Message </Text>
                    (For me)
                  </Text>
                </View>
              </View>
            </View>
          </Modalize>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ChatScreen;

const styles = theme =>
  StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: theme.white,
      marginTop: Platform.OS === 'android' ? hp(2) : 0,
    },
    keyboardAvoiding: {
      flex: 1,
    },
    container: {
      flex: 1,
    },
    scrollContent: {
      paddingTop: hp(1),
      paddingBottom: hp(1),
    },
    // Toggle container styles
    toggleContainer: {
      backgroundColor: theme.white,
      borderBottomWidth: 1,
      borderBottomColor: theme.inputBorder,
      overflow: 'hidden',
    },
    toggleContent: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: wp('5%'),
      paddingVertical: hp('1.5%'),
    },
    toggleLabel: {
      fontSize: wp('4%'),
      fontWeight: '500',
      color: theme.black,
    },
    switch: {
      transform: [{ scaleX: 0.9 }, { scaleY: 0.9 }],
    },

    replyPreviewContainer: {
      paddingHorizontal: wp(4),
      paddingVertical: hp(0.1),
      backgroundColor: theme.white,
      borderTopWidth: 1,
      borderColor: theme.inputBorder,
    },
    replyContent: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.white,
      borderRadius: wp(2),
      padding: wp(2),
    },
    replyLine: {
      width: wp(1),
      height: '100%',
      backgroundColor: theme.primaryButton,
      borderRadius: wp(1),
      marginRight: wp(2),
    },
    replyTexts: {
      flex: 1,
    },
    replyingToLabel: {
      fontWeight: 'bold',
      fontSize: wp(3.5),
    },
    replyingToMessage: {
      color: theme.textSecondary,
      fontSize: wp(3.2),
    },
    closeReply: {
      fontSize: wp(5),
      color: theme.gray,
      paddingHorizontal: wp(2),
    },
    boldText: {
      fontWeight: 'bold',
      color: theme.primaryButton,
    },
    modal: {
      padding: 15,
      borderTopLeftRadius: wp(6),
      borderTopRightRadius: wp(6),
    },
    modalContent: {
      padding: 10,
    },
    emojiRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 8,
    },
    emoji: {
      marginRight: 40,
      fontSize: wp(6),
    },

    modalActionRow: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      marginTop: 50,
    },
    actionItem: {
      alignItems: 'center',
    },
    actionLabel: {
      fontSize: 12,
      marginTop: 5,
      color: theme.black,
    },

    modalList: {
      marginTop: 20,
      paddingRight: 20,
    },
    modalListItem: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 20,
    },
    modalListItemText: {
      fontSize: 14,
      marginLeft: 8,
      color: theme.black,
    },

    dateDivider: {
      marginTop: '2%',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
    },
    line: {
      height: 1,
      width: wp(10),
      backgroundColor: LightThemes.purple.grayLight,
    },
    dateText: {
      marginHorizontal: wp(2),
      color: LightThemes.purple.grayLight,
      fontFamily: 'Poppins-Regular',
    },
  });