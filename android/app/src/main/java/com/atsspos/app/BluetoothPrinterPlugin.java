package com.atsspos.app;

import android.Manifest;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothManager;
import android.bluetooth.BluetoothSocket;
import android.content.Context;
import android.util.Base64;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.io.OutputStream;
import java.util.Set;
import java.util.UUID;

/**
 * Talks to an already-paired Bluetooth Classic (SPP) ESC/POS receipt
 * printer — src/features/printing/capacitorBluetoothProvider.ts is the
 * TypeScript side. We never scan for new devices (the owner pairs the
 * printer via Android's own Bluetooth settings first), so only
 * BLUETOOTH_CONNECT is requested, not BLUETOOTH_SCAN.
 */
@CapacitorPlugin(
    name = "BluetoothPrinter",
    permissions = {
        @Permission(strings = { Manifest.permission.BLUETOOTH_CONNECT }, alias = "bluetooth")
    }
)
public class BluetoothPrinterPlugin extends Plugin {

    // Standard Serial Port Profile UUID — the one virtually every generic
    // ESC/POS Bluetooth thermal printer uses.
    private static final UUID SPP_UUID = UUID.fromString("00001101-0000-1000-8000-00805F9B34FB");

    private BluetoothAdapter getAdapter() {
        BluetoothManager manager = (BluetoothManager) getContext().getSystemService(Context.BLUETOOTH_SERVICE);
        return manager == null ? null : manager.getAdapter();
    }

    @PluginMethod
    public void listPairedDevices(PluginCall call) {
        if (getPermissionState("bluetooth") != PermissionState.GRANTED) {
            requestPermissionForAlias("bluetooth", call, "listPairedDevicesCallback");
            return;
        }
        listPairedDevicesImpl(call);
    }

    @PermissionCallback
    private void listPairedDevicesCallback(PluginCall call) {
        if (getPermissionState("bluetooth") == PermissionState.GRANTED) {
            listPairedDevicesImpl(call);
        } else {
            call.reject("Bluetooth permission denied");
        }
    }

    private void listPairedDevicesImpl(PluginCall call) {
        BluetoothAdapter adapter = getAdapter();
        if (adapter == null) {
            call.reject("This device has no Bluetooth adapter");
            return;
        }

        JSArray devices = new JSArray();
        try {
            Set<BluetoothDevice> bonded = adapter.getBondedDevices();
            for (BluetoothDevice device : bonded) {
                JSObject entry = new JSObject();
                entry.put("name", device.getName());
                entry.put("address", device.getAddress());
                devices.put(entry);
            }
        } catch (SecurityException e) {
            call.reject("Bluetooth permission denied", e);
            return;
        }

        JSObject result = new JSObject();
        result.put("devices", devices);
        call.resolve(result);
    }

    @PluginMethod
    public void print(PluginCall call) {
        if (getPermissionState("bluetooth") != PermissionState.GRANTED) {
            requestPermissionForAlias("bluetooth", call, "printCallback");
            return;
        }
        printImpl(call);
    }

    @PermissionCallback
    private void printCallback(PluginCall call) {
        if (getPermissionState("bluetooth") == PermissionState.GRANTED) {
            printImpl(call);
        } else {
            call.reject("Bluetooth permission denied");
        }
    }

    private void printImpl(PluginCall call) {
        String address = call.getString("address");
        String data = call.getString("data");
        if (address == null || data == null) {
            call.reject("Both 'address' and 'data' (base64 ESC/POS bytes) are required");
            return;
        }

        BluetoothAdapter adapter = getAdapter();
        if (adapter == null) {
            call.reject("This device has no Bluetooth adapter");
            return;
        }

        byte[] bytes = Base64.decode(data, Base64.DEFAULT);

        // One connection per print job, matching print-bridge/server.js's
        // one-shot-per-job approach for LAN printers.
        try {
            BluetoothDevice device = adapter.getRemoteDevice(address);
            BluetoothSocket socket = device.createRfcommSocketToServiceRecord(SPP_UUID);
            try {
                socket.connect();
                OutputStream out = socket.getOutputStream();
                out.write(bytes);
                out.flush();
            } finally {
                socket.close();
            }
            call.resolve();
        } catch (SecurityException e) {
            call.reject("Bluetooth permission denied", e);
        } catch (Exception e) {
            call.reject("Could not print to " + address + ": " + e.getMessage(), e);
        }
    }
}
