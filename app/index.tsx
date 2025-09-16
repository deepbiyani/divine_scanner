import { Link } from "expo-router";
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

export default function HomeScreen() {
    return (
        <LinearGradient colors={["#0a84ff", "#4facfe"]} style={styles.container}>
            <Text style={styles.title}>🎟️ Pass Scanning App</Text>

            <View style={styles.buttonContainer}>
                <Link href="/scanner" asChild>
                    <TouchableOpacity style={styles.button}>
                        <Text style={styles.buttonText}>Scan Ticket</Text>
                    </TouchableOpacity>
                </Link>

                <Link href="/BookingsScreen" asChild>
                    <TouchableOpacity style={styles.buttonSecondary}>
                        <Text style={styles.buttonText}>Bookings</Text>
                    </TouchableOpacity>
                </Link>
            </View>

            <Text style={styles.hint}>
                Tap <Text style={styles.highlight}>Open Scanner</Text> to scan attendee QR codes.
            </Text>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
    },
    title: {
        fontSize: 30,
        marginBottom: 40,
        fontWeight: "700",
        color: "#fff",
        textAlign: "center",
    },
    buttonContainer: {
        width: "100%",
        alignItems: "center",
        gap: 20,
    },
    button: {
        backgroundColor: "#fff",
        paddingVertical: 16,
        paddingHorizontal: 32,
        borderRadius: 12,
        width: "80%",
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 6,
        elevation: 5,
    },
    buttonSecondary: {
        backgroundColor: "#222",
        paddingVertical: 16,
        paddingHorizontal: 32,
        borderRadius: 12,
        width: "80%",
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
        elevation: 5,
    },
    buttonText: {
        color: "#0a84ff",
        fontSize: 18,
        fontWeight: "700",
    },
    hint: {
        marginTop: 30,
        color: "#fff",
        fontSize: 14,
        textAlign: "center",
    },
    highlight: {
        fontWeight: "bold",
        color: "#FFD700",
    },
});

