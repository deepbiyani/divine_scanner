import { CameraView, CameraType, useCameraPermissions, BarcodeScanningResult } from "expo-camera";
import { useState } from "react";
import { Alert, Button, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useRouter } from "expo-router";

export default function Scanner() {
    const [facing, setFacing] = useState<CameraType>("back");
    const [permission, requestPermission] = useCameraPermissions();
    const [scanned, setScanned] = useState(false);
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const BASE_URL = "https://whatsapp-booking-bot-by57.onrender.com"; // <-- replace with your backend

    if (!permission) return <View />;

    if (!permission.granted) {
        return (
            <View style={styles.container}>
                <Text style={styles.message}>We need your permission to show the camera</Text>
                <Button onPress={requestPermission} title="Grant Permission" />
            </View>
        );
    }

    function toggleCameraFacing() {
        setFacing((current) => (current === "back" ? "front" : "back"));
    }

    async function handleBarcodeScanned(result: BarcodeScanningResult) {
        // if (scanned) return;
        // setScanned(true);
        // Alert.alert("QR Scanned!", `Data: ${result.data}`, [
        //     { text: "OK", onPress: () => setScanned(false) },
        // ]);

        if (scanned) return;
        setScanned(true);
        setLoading(true);

        try {
            const bookingId = result.data.trim(); // QR should contain booking ID
            const response = await fetch(`${BASE_URL}/api/bookings/${bookingId}`);
            const json = await response.json();

            console.log(json);
            if (!json.success) {
                Alert.alert("Booking Info", JSON.stringify(json.message, null, 2), [
                    { text: "Close", onPress: () => setScanned(false) },
                ]);
            } else {
                // Navigate and pass booking details
                router.push({
                    pathname: "/booking-details",
                    params: { booking: JSON.stringify(json.data) },
                });
            }


        } catch (error: any) {
            Alert.alert("Error", error.message || "Failed to fetch booking", [
                { text: "OK", onPress: () => setScanned(false) },
            ]);
        } finally {
            setLoading(false);
        }
    }

    return (
        <View style={styles.container}>
            <CameraView
                style={styles.camera}
                facing={facing}
                onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
                barcodeScannerSettings={{
                    barcodeTypes: ["qr"], // only detect QR
                }}
            >
                <View style={styles.overlay}>
                    <View style={styles.frame} />
                </View>
            </CameraView>

            <View style={styles.buttonContainer}>
                <TouchableOpacity style={styles.button} onPress={toggleCameraFacing}>
                    <Text style={styles.text}>Flip</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: "center" },
    message: { textAlign: "center", paddingBottom: 10 },
    camera: { flex: 1 },
    buttonContainer: {
        position: "absolute",
        bottom: 64,
        flexDirection: "row",
        width: "100%",
        justifyContent: "center",
    },
    button: { padding: 12, backgroundColor: "#0006", borderRadius: 8 },
    text: { fontSize: 18, fontWeight: "bold", color: "white" },
    overlay: { flex: 1, justifyContent: "center", alignItems: "center" },
    frame: { width: 250, height: 250, borderWidth: 4, borderColor: "white", borderRadius: 12 },
});
