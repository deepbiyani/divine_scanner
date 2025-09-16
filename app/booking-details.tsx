import { useLocalSearchParams, useRouter } from "expo-router";
import { View, Text, StyleSheet, Button, ScrollView, Alert, ActivityIndicator } from "react-native";
import { useEffect, useState } from "react";

export default function BookingDetails() {
    const { booking } = useLocalSearchParams();
    const router = useRouter();
    // const bookingData = booking ? JSON.parse(booking as string) : null;
    const [bookingData, setBookingData] = useState<any>(booking ? JSON.parse(booking as string) : null);
    const [loading, setLoading] = useState(false);
    const BASE_URL = "https://whatsapp-booking-bot-by57.onrender.com"; // <-- replace with your backend
    // Load booking from params first
    useEffect(() => {
        try {
            console.log(booking)
            if (booking.success) {
                const parsed = JSON.parse(booking as string);
                setBookingData(parsed.data);
            }
        } catch (error) {
            console.error("Failed to parse booking:", error);
        }
    }, [booking]);

    // Fetch fresh booking details from API
    const fetchBooking = async (id: string) => {
        try {
            console.log(id);
            setLoading(true);
            const response = await fetch(BASE_URL + `/api/bookings/${id}`);
            if (!response.ok) throw new Error("Failed to fetch booking");
            const result = await response.json();
            setBookingData(result);
        } catch (error: any) {
            Alert.alert("Error", error.message);
        } finally {
            setLoading(false);
        }
    };

    const registerEntry = async () => {
        if (!bookingData?._id) {
            Alert.alert("Error", "No booking ID found");
            return;
        }

        try {
            setLoading(true);
            const response = await fetch(BASE_URL + `/api/bookings/register-entry/${bookingData._id}`,
                {
                    method: "GET",
                    headers: { "Content-Type": "application/json" },
                }
            );
            // if (!response.ok) throw new Error("Failed to register entry");
            // Alert.alert("Success", "Checked in successfully ✅");
            // await fetchBooking(bookingData._id);

            if (!response.ok) throw new Error("Failed to register entry");

            // parse response if backend returns updated booking
            const updated = await response.json();
            const updatedBooking = updated.data;
            console.log(updatedBooking);
            if (updatedBooking?._id) {
                setBookingData(updatedBooking); // ✅ update state directly
            } else {
                // fallback: fetch fresh booking from API
                await fetchBooking(updatedBooking._id);
            }

            Alert.alert("Success", "Checked in successfully ✅");

        } catch (error: any) {
            Alert.alert("Error", error.message);
        } finally {
            setLoading(false);
        }
    };

    const isCheckedIn =
        bookingData?.entryStatus?.toLowerCase() === "checked in" ||
        bookingData?.entryStatus?.toLowerCase() === "entered";

    return (
        <View style={styles.container}>
            <Text style={styles.header}>Booking Details 2</Text>

            {loading ? (
                <ActivityIndicator size="large" color="blue" style={{ marginTop: 20 }} />
            ) : (
                <ScrollView style={styles.container}>
                    <View style={styles.card}>
                        {/*<Text style={styles.title}>Booking Details</Text>*/}

                        <View style={styles.item}>
                            <Text style={styles.label}>Name:</Text>
                            <Text style={styles.value}>{bookingData.name}</Text>
                        </View>

                        <View style={styles.item}>
                            <Text style={styles.label}>Email:</Text>
                            <Text style={styles.value}>{bookingData.email}</Text>
                        </View>

                        <View style={styles.item}>
                            <Text style={styles.label}>Phone:</Text>
                            <Text style={styles.value}>{bookingData.phone}</Text>
                        </View>

                        <View style={styles.item}>
                            <Text style={styles.label}>Pass Type:</Text>
                            <Text style={styles.value}>{bookingData.type}</Text>
                        </View>

                        <View style={styles.item}>
                            <Text style={styles.label}>Quantity:</Text>
                            <Text style={styles.value}>{bookingData.quantity}</Text>
                        </View>

                        <View style={styles.item}>
                            <Text style={styles.label}>Amount:</Text>
                            <Text style={styles.value}>₹ {bookingData.amount}</Text>
                        </View>

                        <View style={styles.item}>
                            <Text style={styles.label}>Payment Status:</Text>
                            <Text style={[styles.value, bookingData.paid ? styles.confirmed : styles.pending]}>
                                {bookingData.paid ? "Paid" : "Pending"}
                            </Text>
                        </View>

                        <View style={styles.item}>
                            <Text style={styles.label}>Entry Status:</Text>
                            <Text style={[styles.value, bookingData.entryStatus == 'Pending' ? styles.pending : styles.confirmed ]}>
                                {bookingData.entryStatus}
                            </Text>
                        </View>
                    </View>
                </ScrollView>            )}

            {/* Buttons */}
            {bookingData && (
                <View style={styles.buttonBox}>
                    <Button
                        title={isCheckedIn ? "✅ Already Checked In" : "✅ Check In"}
                        onPress={registerEntry}
                        color={isCheckedIn ? "gray" : "green"}
                        disabled={isCheckedIn || loading}
                    />
                </View>
            )}
            <View style={styles.buttonBox}>
                <Button title="⬅ Back to Scanner" onPress={() => router.back()} />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    // container: { flex: 1, backgroundColor: "#fff", padding: 16 },
    header: { fontSize: 22, fontWeight: "bold", marginBottom: 12, textAlign: "center" },
    // detailsBox: { flex: 1, marginBottom: 16 },
    // label: { fontWeight: "bold", fontSize: 16, marginTop: 8 },
    // value: { fontSize: 16, marginBottom: 4 },
    // buttonBox: { marginBottom: 12 },
    container: {
        flex: 1,
        backgroundColor: "#f4f6f8",
        padding: 16,
    },
    card: {
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 20,
        shadowColor: "#000",
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    title: {
        fontSize: 20,
        fontWeight: "bold",
        marginBottom: 16,
        color: "#333",
    },
    item: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 12,
    },
    label: {
        fontSize: 14,
        fontWeight: "600",
        color: "#555",
    },
    value: {
        fontSize: 14,
        color: "#111",
    },
    confirmed: {
        color: "green",
        fontWeight: "bold",
    },
    pending: {
        color: "orange",
        fontWeight: "bold",
    },
    center: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
    },
    errorText: {
        fontSize: 18,
        color: "red",
    },
    buttonBox: {
        marginBottom: 12,
    },
});
