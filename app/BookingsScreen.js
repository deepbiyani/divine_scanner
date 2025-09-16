import React, { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { View, Text, StyleSheet, FlatList, ActivityIndicator, Button, TouchableOpacity, Alert,  Modal, Linking
} from "react-native";
import { MaterialIcons, FontAwesome5, FontAwesome,MaterialCommunityIcons } from "@expo/vector-icons";
import axios from "axios";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";

// const BASE_URL = "http://your-server-ip:5000"; // replace with your backend
const BASE_URL = "https://whatsapp-booking-bot-by57.onrender.com"; // <-- replace with your backend
// let BASE_URL = 'http://192.168.1.6:3000';

export default function BookingsScreen({ navigation }) {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("all"); // all | paid | unpaid | entered | notEntered
    // const [bookings, setBookings] = useState(bookingsData);
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [modalVisible, setModalVisible] = useState(false);
    const router = useRouter();   // ✅ use router

    useEffect(() => {
        fetchBookings().then(r => console.log(r));
    }, [filter]);

    const openEditor = (booking) => {
        setSelectedBooking(booking);
        setModalVisible(true);
    };

    const updateBooking = (field, value) => {
        if (!selectedBooking) return;
        console.log(field, value);
        setSelectedBooking({ ...selectedBooking, [field]: value });
    };

    const saveBooking = async () => {
        try {
            setLoading(true);

            // let BASE_URL = 'http://192.168.1.6:3000';
            console.log(`${BASE_URL}/api/bookings/update`)
            console.log(JSON.stringify(selectedBooking))
            const response = await fetch(`${BASE_URL}/api/bookings/update`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(selectedBooking)
            });

            await setBookings((prev) => {
                    prev.map((b) => {
                        return b._id === selectedBooking._id ? selectedBooking : b
                    })
                }
            );
            await setModalVisible(false);
            await setSelectedBooking(null);

        } catch (error) {
            console.error("E", error);
        } finally {
            setLoading(false);
        }

    };

    const downloadPass = async (item) => {

        try {
            console.log(item._id);

            if (!item._id) {
                Alert.alert("Invalid booking id");
                return;
            }

            // let BASE_URL = 'http://192.168.1.6:3000';
            // let BASE_URL = 'http://http://localhost:3000';

            console.log(BASE_URL + `/api/bookings/pass/${item._id}`)
            // const response = await axios.get(
            //     BASE_URL + `api/bookings/pass/${item._id}`,
            //     { responseType: "blob" } // important
            // );

            const response = await axios.get(`${BASE_URL}/api/bookings/pass/${item._id}`, {
                responseType: "arraybuffer", // better for PDF
            });


            console.log(response);

            // Convert arraybuffer → base64
            const base64Data = Buffer.from(response.data, "binary").toString("base64");

            // Temporary file path (inside app sandbox)
            const fileUri = FileSystem.cacheDirectory + `${bookingId}_pass.pdf`;

            // Write PDF temporarily
            await FileSystem.writeAsStringAsync(fileUri, base64Data, {
                encoding: FileSystem.EncodingType.Base64,
            });

            // Open directly with share dialog (no manual saving)
            await Sharing.shareAsync(fileUri, {
                mimeType: "application/pdf",
                dialogTitle: "Open your Pass",
                UTI: "com.adobe.pdf",
            });

            // const url = window.URL.createObjectURL(new Blob([response.data]));
            // const link = document.createElement("a");
            //
            // link.href = url;
            // link.setAttribute("download", `${item._id}_pass.pdf`); // filename
            // document.body.appendChild(link);
            // link.click();
            // link.remove();
        } catch (error) {
            console.error("Error downloading pass:", error.message);
        }
    };


    const fetchBookings = async () => {
        try {
            const response = await fetch(`${BASE_URL}/api/bookings`);
            const data = await response.json();
            setBookings(data.data);
        } catch (error) {
            console.error("Error fetching bookings:", error);
        } finally {
            setLoading(false);
        }
    };

    const safeBookings = Array.isArray(bookings) ? bookings : [];

    const counts = {
        all: safeBookings.length,
        paid: safeBookings.filter((b) => b.paid).length,
        unpaid: safeBookings.filter((b) => !b.paid).length,
        entered: safeBookings.filter((b) => b.entryStatus  === 'Entered').length,
        notEntered: safeBookings.filter((b) => b.entryStatus !== 'Entered').length,
    };

    const filteredBookings = safeBookings.filter((item) => {
        if (filter === "paid") return item.paid === true;
        if (filter === "unpaid") return item.paid === false;
        if (filter === "entered") return item.entryStatus === 'Entered';
        if (filter === "pending") return item.entryStatus !== 'Pending';
        return true; // all
    });

    const renderBooking = ({ item }) => (
        <View style={styles.card}>
            <Text style={styles.name}>{item.name}</Text>
            <Text>Email: {item.email}</Text>
            <Text>Phone: {item.phone}</Text>
            <Text>Pass: {item.type} ({item.quantity})</Text>
            <Text>Payment: {item.paid ? "✅ Paid" : " Pending"}</Text>
            <Text>Status: {item.entryStatus === "Entered" ? "✅ Checked In" : "❌ Not checked"}</Text>

            <View style={styles.contactIcons}>
                {item.whatsapp && (
                    <MaterialCommunityIcons
                        style={{ marginRight: 10 }}
                        name="whatsapp"
                        size={22}
                        color="#25D366"
                        onPress={() => {
                            const number = item.whatsapp.replace("@c.us", "");
                            Linking.openURL(`https://wa.me/${number}`);
                        }}
                    />
                )}
                {item.phone && (
                    <FontAwesome5
                        name="phone"
                        size={20}
                        color="#4B5563"
                        onPress={() => Linking.openURL(`tel:${item.phone}`)}
                        style={{ marginRight: 10 }}
                    />
                )}
                {item.paid && (
                    <FontAwesome
                        name="download"
                        size={20}
                        color="#2563EB"
                        onPress={() => downloadPass(item)} // your download function
                        style={{ marginRight: 10 }}
                    />
                )}
            </View>
            <TouchableOpacity
                style={styles.editButton}
                onPress={() => openEditor(item)}>
                <Text style={styles.editText}><FontAwesome name="edit" size={12} color="#fff" tyle={{ marginRight: 10, marginLeft: 10 }} />  Edit</Text>
            </TouchableOpacity>
            {/*<TouchableOpacity style={styles.editButton} onPress={() => openEditor(item)}>*/}
            {/*    <Text style={styles.editText}> <FontAwesome name="edit" size={18} color="#fff" />️</Text>*/}
            {/*</TouchableOpacity>*/}
        </View>
    );

    if (loading) {
        return (
            <View style={styles.loading}>
                <ActivityIndicator size="large" color="#2196F3" />
                <Text>Loading bookings...</Text>
            </View>
        );
    }

    return (

        <View style={styles.container}>
            <View style={styles.filterRow}>
                {[
                    { key: "all", label: "All" },
                    { key: "paid", label: "Paid" },
                    { key: "unpaid", label: "Unpaid" },
                    { key: "entered", label: "Entered" },
                    { key: "notEntered", label: "Not Entered" },
                ].map((f) => (
                    <TouchableOpacity
                        key={f.key}
                        style={[
                            styles.filterBtn,
                            filter === f.key && styles.filterBtnActive,
                        ]}
                        onPress={() => setFilter(f.key)}
                    >
                        <Text
                            style={[
                                styles.filterText,
                                filter === f.key && styles.filterTextActive,
                            ]}
                        >
                            {f.label} ({counts[f.key]})
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            <FlatList
                data={filteredBookings}
                keyExtractor={(item) => item._id}
                renderItem={renderBooking}
                ListEmptyComponent={<Text>No bookings found</Text>}
            />

            {/* Edit Modal */}
            <Modal
                visible={modalVisible}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>
                        {selectedBooking && (
                            <>
                                <Text style={styles.modalTitle}>
                                    Edit {selectedBooking.name}
                                </Text>

                                {/* Paid Status */}
                                <Text style={styles.sectionTitle}>Payment Status</Text>
                                <View style={styles.optionRow}>
                                    {[true, false].map((status) => (
                                        <TouchableOpacity
                                            key={status}
                                            style={[
                                                styles.optionButton,
                                                selectedBooking.paid === status &&
                                                styles.optionActive,
                                            ]}
                                            onPress={() => updateBooking("paid", status)}
                                        >
                                            <Text
                                                style={[
                                                    styles.optionText,
                                                    selectedBooking.paid === status &&
                                                    styles.optionActiveText,
                                                ]}
                                            >
                                                {status ? "Paid" : "Pending"}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>

                                {/* Entry Status */}
                                <Text style={styles.sectionTitle}>Entry Status</Text>
                                <View style={styles.optionRow}>
                                    {["Entered", "Pending"].map((status) => (
                                        <TouchableOpacity
                                            key={status}
                                            style={[
                                                styles.optionButton,
                                                selectedBooking.entryStatus === status &&
                                                styles.optionActive,
                                            ]}
                                            onPress={() => updateBooking("entryStatus", status)}
                                        >
                                            <Text
                                                style={[
                                                    styles.optionText,
                                                    selectedBooking.entryStatus === status &&
                                                    styles.optionActiveText,
                                                ]}
                                            >
                                                {status}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>

                                {/* Actions */}
                                <View style={styles.actionRow}>
                                    <TouchableOpacity
                                        style={[styles.actionButton, styles.cancelButton]}
                                        onPress={() => setModalVisible(false)}
                                    >
                                        <Text style={styles.actionText}>Cancel</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[styles.actionButton, styles.saveButton]}
                                        onPress={saveBooking}
                                    >
                                        <Text style={[styles.actionText, { color: "#fff" }]}>
                                            Save
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            </>
                        )}
                    </View>
                </View>
            </Modal>
            <View style={styles.backBtn}>
                <Button title="Back to Home" onPress={() => router.push("/")} color="#f44336" />
                {/*<Button title="Back to Home" onPress={() => navigation.goBack()} color="#f44336" />*/}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 15, backgroundColor: "#fff" },
    card: { backgroundColor: "#f1f1f1", padding: 15, marginBottom: 12, borderRadius: 8, elevation: 2,},
    name: { fontSize: 18, fontWeight: "bold", marginBottom: 5 },
    loading: { flex: 1, justifyContent: "center", alignItems: "center" },
    backBtn: { marginTop: 10 },
    filterRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 15, flexWrap: "wrap",},
    filterBtn: { fontSize: 10, paddingVertical: 2, paddingHorizontal: 5, borderRadius: 4, backgroundColor: "#e0e0e0", marginRight: 2, marginBottom: 2,},
    filterBtnActive: { backgroundColor: "#0a84ff"},
    filterText: { fontSize: 10, color: "#000", fontWeight: "600" },


    // container: { flex: 1, padding: 16, backgroundColor: "#fff" },
    title: { fontSize: 24, fontWeight: "bold", marginBottom: 16, textAlign: "center" },
    // card: {
    //     backgroundColor: "#f9f9f9",
    //     padding: 16,
    //     marginBottom: 10,
    //     borderRadius: 10,
    //     borderWidth: 1,
    //     borderColor: "#ddd",
    // },
    // name: { fontSize: 18, fontWeight: "bold" },
    status: { fontSize: 14, color: "#555" },
    // editButton: { marginTop: 10, alignSelf: "flex-start" },
    // editText: { color: "#0a84ff", fontWeight: "600" },

    modalOverlay: {
        flex: 1,
        justifyContent: "center",
        backgroundColor: "rgba(0,0,0,0.5)",
        padding: 20,
    },
    modalContainer: {
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 20,
    },
    modalTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 16 },
    sectionTitle: { fontWeight: "bold", marginTop: 10, marginBottom: 6 },
    optionRow: { flexDirection: "row", marginBottom: 10 },
    optionButton: {
        borderWidth: 1,
        borderColor: "#0a84ff",
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 8,
        marginRight: 10,
    },
    optionText: { color: "#0a84ff", fontWeight: "600" },
    optionActive: { backgroundColor: "#0a84ff" },
    optionActiveText: { color: "#fff" },

    actionRow: { flexDirection: "row", justifyContent: "flex-end", marginTop: 16 },
    actionButton: {
        paddingVertical: 10,
        paddingHorizontal: 18,
        borderRadius: 8,
        marginLeft: 10,
    },
    cancelButton: { backgroundColor: "#eee" },
    saveButton: { backgroundColor: "#0a84ff" },
    actionText: { fontWeight: "600" },
    editButton: {
        position: "absolute",
        top: 10,
        right: 10,
        backgroundColor: "#8d929f",
        padding: 0,
        borderRadius: 5,
    },
    editText: {
        color: "rgba(28,29,30,0.65)",
        fontWeight: "bold",
        padding: 5,
        fontSize: 12,
    },
    contactIcons: {
        position: "absolute",
        bottom: 10,
        right: 10,
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 10,
    },


});
