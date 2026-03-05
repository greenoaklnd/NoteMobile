// AddNoteScreen.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

/*
  NoteItem: a stable child component (declared OUTSIDE AddNoteScreen)
  It may use hooks (internal state) safely — its hooks run in the same order
  every render for that component instance.
*/
function NoteItem({ note, index, onDelete, onSaveEdit }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editingContent, setEditingContent] = useState(note.content);

  const startEdit = () => {
    setEditingContent(note.content);
    setIsEditing(true);
  };

  const cancelEdit = () => {
    setIsEditing(false);
    setEditingContent(note.content);
  };

  const save = () => {
    const trimmed = editingContent.trim();
    if (!trimmed) {
      Alert.alert('Empty', 'Note cannot be empty');
      return;
    }
    onSaveEdit(index, trimmed);
    setIsEditing(false);
  };

  const confirmDelete = () => {
    Alert.alert('Delete', 'Delete this note?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => onDelete(index) },
    ]);
  };

  return (
    <View style={styles.noteBox}>
      {isEditing ? (
        <>
          <TextInput
            value={editingContent}
            onChangeText={setEditingContent}
            style={styles.editInput}
            multiline
          />
          <View style={styles.rowBetween}>
            <Button title="Save" onPress={save} />
            <Button title="Delete" onPress={confirmDelete} color="red" />
            <Button title="Cancel" onPress={cancelEdit} />
          </View>
        </>
      ) : (
        <TouchableOpacity onPress={startEdit}>
          <Text style={styles.noteText}>{note.content}</Text>
          <Text style={styles.noteDate}>{new Date(note.date).toLocaleString()}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

/* Parent screen — no conditional hooks here */
export default function AddNoteScreen({ route, navigation }) {
  const { category } = route.params;
  const [content, setContent] = useState('');
  const [existingNotes, setExistingNotes] = useState([]);

  useEffect(() => {
    loadCategoryNotes();
  }, []);

  const loadCategoryNotes = async () => {
    try {
      const data = await AsyncStorage.getItem('notes');
      const notes = data ? JSON.parse(data) : [];
      const filtered = notes
        .filter((n) => n.category === category)
        .sort((a, b) => new Date(b.date) - new Date(a.date));
      setExistingNotes(filtered);
    } catch (err) {
      console.log('loadCategoryNotes error', err);
    }
  };

  // Save new note immediately and prepend to local list
  const addAnother = async () => {
    const trimmed = content.trim();
    if (!trimmed) return;

    const newNote = { category, content: trimmed, date: new Date().toISOString() };

    try {
      // Local save
      const stored = await AsyncStorage.getItem('notes');
      const notes = stored ? JSON.parse(stored) : [];
      const updated = [newNote, ...notes];
      await AsyncStorage.setItem('notes', JSON.stringify(updated));
      setExistingNotes((prev) => [newNote, ...prev]);
      setContent('');

      // ------------------------------
      // 🔥 SYNC TO SERVER (Add Note)
      // ------------------------------
      await fetch("http://YOUR_SERVER_IP:4000/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newNote),
      });
    } catch (err) {
      console.log('addAnother error', err);
    }
  };


  // Delete by index in existingNotes (which is local order newest-first)
  const handleDelete = async (index) => {
    try {
      const toDelete = existingNotes[index];

      const stored = await AsyncStorage.getItem('notes');
      const notes = stored ? JSON.parse(stored) : [];

      const remaining = notes.filter(
        (n) => !(n.category === toDelete.category && n.content === toDelete.content && n.date === toDelete.date)
      );

      await AsyncStorage.setItem('notes', JSON.stringify(remaining));
      const updatedLocal = existingNotes.filter((_, i) => i !== index);
      setExistingNotes(updatedLocal);

      // ------------------------------
      // 🔥 SYNC TO SERVER (Delete Note)
      // ------------------------------
      await fetch("http://YOUR_SERVER_IP:4000/notes/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(toDelete),
      });

    } catch (err) {
      console.log('delete error', err);
    }
  };


  // Save edited content for a note at given index
 // Save edited content for a note at given index
 const handleSaveEdit = async (index, newContent) => {
   try {
     const target = existingNotes[index];
     const stored = await AsyncStorage.getItem('notes');
     const notes = stored ? JSON.parse(stored) : [];

     const updatedStored = notes.map((n) => {
       if (n.category === target.category && n.content === target.content && n.date === target.date) {
         return { ...n, content: newContent };
       }
       return n;
     });

     await AsyncStorage.setItem('notes', JSON.stringify(updatedStored));

     const updatedLocal = existingNotes.slice();
     updatedLocal[index] = { ...target, content: newContent };
     setExistingNotes(updatedLocal);

     // ------------------------------
     // 🔥 SYNC TO SERVER (Edit Note)
     // ------------------------------
     await fetch("http://YOUR_SERVER_IP:4000/notes/update", {
       method: "PUT",
       headers: { "Content-Type": "application/json" },
       body: JSON.stringify({
         original: target,
         updated: { ...target, content: newContent }
       }),
     });

   } catch (err) {
     console.log('save edit error', err);
   }
 };




  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>{category} Notes</Text>

      {existingNotes.length === 0 ? (
        <Text style={styles.noNotes}>No notes yet for this category.</Text>
      ) : (
        existingNotes.map((note, idx) => (
          <NoteItem
            key={note.date + '_' + idx}
            note={note}
            index={idx}
            onDelete={handleDelete}
            onSaveEdit={handleSaveEdit}
          />
        ))
      )}

      <TextInput
        multiline
        placeholder="Write your note..."
        value={content}
        onChangeText={setContent}
        style={styles.input}
      />

      <View style={styles.rowBetween}>
        <Button title="Add Another" onPress={addAnother} />
        <Button title="Finish" onPress={() => navigation.goBack()} />
      </View>
    </ScrollView>
  );
}

/* Styles */
const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: '#fff', flex: 1 },
  title: { fontSize: 20, fontWeight: 'bold', marginBottom: 10 },
  noNotes: { color: 'gray', marginBottom: 15 },
  noteBox: {
    padding: 10,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    marginBottom: 10,
  },
  noteText: { fontSize: 14, marginBottom: 4 },
  noteDate: { color: 'gray', fontSize: 11 },
  editInput: {
    borderWidth: 1,
    borderColor: 'black',
    padding: 8,
    borderRadius: 8,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    padding: 10,
    height: 120,
    textAlignVertical: 'top',
    marginTop: 20,
    borderRadius: 8,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
});
