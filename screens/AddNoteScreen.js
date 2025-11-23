import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function AddNoteScreen({ route, navigation }) {
  const { category } = route.params;
  const [content, setContent] = useState('');
  const [existingNotes, setExistingNotes] = useState([]);

  useEffect(() => {
    loadCategoryNotes();
  }, []);

  const loadCategoryNotes = async () => {
    const data = await AsyncStorage.getItem("notes");
    const notes = data ? JSON.parse(data) : [];

    // Filter only notes from this category
    const filtered = notes
      .filter((n) => n.category === category)
      .sort((a, b) => new Date(b.date) - new Date(a.date)); // newest first

    setExistingNotes(filtered);
  };

  const saveNote = async () => {
    if (!content.trim()) return;

    const newNote = {
      category,
      content,
      date: new Date().toISOString()
    };

    const stored = await AsyncStorage.getItem('notes');
    const notes = stored ? JSON.parse(stored) : [];

    notes.push(newNote);
    await AsyncStorage.setItem('notes', JSON.stringify(notes));

    navigation.goBack();
  };

  return (
    <ScrollView style={{ padding: 20 }}>

      {/* CATEGORY TITLE */}
      <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 10 }}>
        {category} Notes
      </Text>

      {/* SHOW PAST NOTES */}
      {existingNotes.length === 0 ? (
        <Text style={{ color: 'gray', marginBottom: 15 }}>
          No notes yet for this category.
        </Text>
      ) : (
        existingNotes.map((note, index) => (
          <View
            key={index}
            style={{
              padding: 10,
              backgroundColor: '#f0f0f0',
              borderRadius: 8,
              marginBottom: 10
            }}
          >
            <Text style={{ fontSize: 14, marginBottom: 4 }}>
              {note.content}
            </Text>
            <Text style={{ color: 'gray', fontSize: 11 }}>
              {new Date(note.date).toLocaleString()}
            </Text>
          </View>
        ))
      )}

      {/* INPUT BOX */}
      <TextInput
        multiline
        placeholder="Write your note..."
        value={content}
        onChangeText={setContent}
        style={{
          borderWidth: 1,
          padding: 10,
          height: 150,
          textAlignVertical: 'top',
          marginTop: 20,
          borderRadius: 8
        }}
      />

      <Button title="Save Note" onPress={saveNote} />
    </ScrollView>
  );
}
