import React, { useEffect, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, TextInput } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import categories from "../data/categories.js";

export default function DailyViewScreen() {
  const [groupedNotes, setGroupedNotes] = useState([]);
  const [search, setSearch] = useState("");
  const navigation = useNavigation();

  useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = async () => {
    try {
      const data = await AsyncStorage.getItem("notes");
      const parsed = data ? JSON.parse(data) : [];

      const noteGroups = {};
      parsed.forEach((note) => {
        if (!noteGroups[note.category]) noteGroups[note.category] = [];
        noteGroups[note.category].push(note);
      });

      const formatted = categories.map((cat) => ({
        category: cat,
        entries: noteGroups[cat] || [],
      }));

      setGroupedNotes(formatted);
    } catch (err) {
      console.log("Error loading notes:", err);
    }
  };

  const filteredNotes = (groupedNotes || []).filter((item) =>
    item.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <View style={{ flex: 1, padding: 15 }}>
      <Text style={{ fontSize: 22, marginBottom: 10 }}>This Week</Text>

      <TextInput
        placeholder="Search topic..."
        value={search}
        onChangeText={setSearch}
        style={{
          borderWidth: 1,
          padding: 10,
          marginBottom: 15,
          borderRadius: 8,
          backgroundColor: "#fff",
        }}
      />

      <FlatList
        data={filteredNotes}
        numColumns={2}
        columnWrapperStyle={{ justifyContent: "space-between" }}
        keyExtractor={(item) => item.category}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={{
              width: "48%",
              backgroundColor: "#f0f0f0", // MATCH AddNoteScreen
              padding: 12,
              marginBottom: 12,
              borderRadius: 8, // same smooth rounded look
              borderWidth: 1,
              borderColor: "#ddd",
            }}


            onPress={() =>
              navigation.navigate("AddNoteScreen", { category: item.category })
            }
          >
            {/* Centered title */}
            <Text
              style={{
                fontSize: 16,
                fontWeight: "bold",
                marginBottom: 8,
                textAlign: "center", // <-- added this
              }}
            >
              {item.category}
            </Text>

            {item.entries.length === 0 ? (
              <Text style={{ color: "gray", fontSize: 12 }}>No entries</Text>
            ) : (
              item.entries.slice(0, 3).map((entry, idx) => (
                <Text key={idx} style={{ fontSize: 12, color: "#555" }}>
                  • {entry.content}
                </Text>
              ))
            )}
          </TouchableOpacity>

        )}
      />
    </View>
  );
}
