import { Pressable, StyleSheet, Text, View } from "react-native";

export const NoLocationState = ({ onRetry }) => (
  <View style={styles.centeredContainer}>
    <Text style={styles.errorText}>Localisation non disponible</Text>
    <Text style={styles.subErrorText}>
      Veuillez autoriser l'accès à votre position
    </Text>
    <Pressable style={styles.retryButton} onPress={onRetry}>
      <Text style={styles.retryButtonText}>Autoriser la localisation</Text>
    </Pressable>
  </View>
);

const styles = StyleSheet.create({
  centeredContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  errorText: {
    color: "#ff6b6b",
    fontSize: 18,
    fontWeight: "500",
    textAlign: "center",
    marginBottom: 10,
  },
  subErrorText: {
    color: "#ffffff80",
    fontSize: 14,
    textAlign: "center",
    marginBottom: 30,
  },
  retryButton: {
    backgroundColor: "#5f749c",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "500",
  },
});
