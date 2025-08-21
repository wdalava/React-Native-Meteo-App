import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

export const LoadingState = () => (
  <View style={styles.centeredContainer}>
    <ActivityIndicator size="large" color="#fff" />
    <Text style={styles.loadingText}>Chargement des données météo...</Text>
  </View>
);

const styles = StyleSheet.create({
  centeredContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  loadingText: {
    color: "#fff",
    fontSize: 16,
    marginTop: 20,
    textAlign: "center",
  },
});
