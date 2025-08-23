
import React, {useState, useRef, useEffect} from 'react';
import { View, TextInput, Image, StyleSheet, TouchableOpacity, SafeAreaView, Text, Modal,TouchableWithoutFeedback, Keyboard, Platform } from 'react-native';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useSelector } from 'react-redux'
import PaperclipIcon from '../Svg Components/PaperclipIcon';
import SmileIcon from '../Svg Components/SmileIcon';
import SendIcon from '../Svg Components/SendIcon';

const MessageInputBar = ({
  avatarUri,
  message,
  setMessage,
  onSendPress,
}) => {
  const { theme } = useSelector(state => state.theme); // Accessing full theme colors
   const [modalVisible, setModalVisible] = useState(false);
   const textInputRef = useRef(null);
   const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);

  // Track keyboard state
  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', () => {
      setIsKeyboardOpen(true);
    });
    const keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', () => {
      setIsKeyboardOpen(false);
    });

    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);

//  Before opening the modal, close the keyboard and blur the input.
    const handleModalOpen = () => {
    setModalVisible(true);
  };

  const handleModalClose = () => {
    setModalVisible(false);
  };

  // Remove handleInputFocus function - no longer needed

  return (
    <SafeAreaView style={{ backgroundColor: theme.white }}>
    <View style={styles(theme).container}>
      {/* Avatar */}
      <Image source={{ uri: avatarUri }} style={styles(theme).avatar} />

      {/* Input Field */}
      <View style={styles(theme).inputWrapper}>
        <TextInput
          ref={textInputRef}
          style={styles(theme).textInput}
          placeholder="Message"
          placeholderTextColor={theme.gray}
          value={message}
          onChangeText={setMessage}
          onFocus={() => {}}
          editable={!modalVisible}
        />
        <TouchableOpacity onPress={handleModalOpen}>
           <PaperclipIcon width={20} height={20} color={theme.gray} />
         </TouchableOpacity>
         <TouchableOpacity>
           <SmileIcon width={20} height={20} color={theme.gray} />
         </TouchableOpacity>
      </View>

      {/* Send Button */}
      <TouchableOpacity onPress={onSendPress} style={styles(theme).sendButton}>
        <SendIcon width={50} height={50} circleColor="#6C5CE7" iconColor="#fff" />
      </TouchableOpacity>
    </View>

     {/*  Modal  */}
      <Modal
        // animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={handleModalClose}>
          <View style={styles(theme).modalOverlay}>
            <View style={[
              styles(theme).modalContainer,
              isKeyboardOpen ? styles(theme).modalAboveKeyboard : styles(theme).modalAboveInput
            ]}>
              
              <TouchableOpacity style={styles(theme).option}>
                <Text style={styles(theme).optionText}>📷 Camera</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles(theme).option}>
                <Text style={styles(theme).optionText}>🖼️ Gallery</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles(theme).option}>
                <Text style={styles(theme).optionText}>📄 Document</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles(theme).option}>
                <Text style={styles(theme).optionText}>📍 Location</Text>
              </TouchableOpacity>

            </View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </SafeAreaView>
  );
};

export default MessageInputBar;

const styles = (theme) => StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: wp('2.5%'),
  },
  avatar: {
    width: wp('10.5%'),
    height: wp('10.5%'),
    borderRadius: wp('6%'),
    marginRight: wp('2%'),
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1, 
    maxWidth: wp('75%'),
    backgroundColor: theme.white,
    borderColor: theme.inputBorder,
    borderWidth: 1,
    borderRadius: wp('10%'),
    paddingHorizontal: wp('3%'),
    paddingVertical: hp('0.7%'),
    gap: wp('2%')
  },
  textInput: {
    flex: 1,
    fontSize: wp('3.8%'),
    color: theme.black,
  },
  icon: {
    marginLeft: wp('2%'),
  },
  sendButton: {
    backgroundColor: theme.primaryButton,
    padding: wp('3%'),
    borderRadius: wp('6%'),
    marginLeft: wp('2%'),
    width: wp('10.5%'),
    height: wp('10.5%'),
    justifyContent: 'center',
    alignItems: 'center',

  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "transparent", // Remove overlay background
  },
  modalContainer: {
    backgroundColor: theme.white,
    padding: 20,
    marginBottom: 20, // Reduced margin to be closer to keyboard
    marginHorizontal: 10,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  modalAboveKeyboard: {
    marginBottom: hp('10%'), // Adjust based on keyboard height
  },
  modalAboveInput: {
    marginBottom: hp('2%'), // Adjust based on input bar height
  },
  option: {
    paddingVertical: 12,
  },
  optionText: {
    fontSize: 16,
    color: theme.black,
  },
  
});