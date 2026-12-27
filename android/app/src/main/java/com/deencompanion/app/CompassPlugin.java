package com.deencompanion.app;

import android.content.Context;
import android.hardware.GeomagneticField;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.media.AudioAttributes;
import android.os.Build;
import android.os.VibrationAttributes;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.view.Surface;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * The direction the phone faces, in degrees clockwise from TRUE north. The web compass only gives magnetic north,
 * which is several degrees off in many countries; here the difference for the person's location is corrected.
 */
@CapacitorPlugin(name = "Compass")
public class CompassPlugin extends Plugin implements SensorEventListener {
    private SensorManager sensors;
    private boolean running = false;
    private float declination = 0;
    private boolean poorAccuracy = false;
    private final float[] matrix = new float[9];
    private final float[] screen = new float[9];

    @Override
    public void load() {
        sensors = (SensorManager) getContext().getSystemService(Context.SENSOR_SERVICE);
    }

    /** Starts sending "heading" events; call again with a new position to update the true-north correction. */
    @PluginMethod
    public void start(PluginCall call) {
        Double lat = call.getDouble("lat");
        Double lng = call.getDouble("lng");
        if (lat != null && lng != null) {
            declination = new GeomagneticField(lat.floatValue(), lng.floatValue(), 0, System.currentTimeMillis()).getDeclination();
        }
        if (!running) running = listen();
        JSObject result = new JSObject();
        result.put("available", running);
        call.resolve(result);
    }

    @PluginMethod
    public void stop(PluginCall call) {
        running = false;
        sensors.unregisterListener(this);
        call.resolve();
    }

    /** The buzz on facing the Qibla. Not sent as touch feedback, which many people switch off. */
    @PluginMethod
    public void buzz(PluginCall call) {
        Vibrator vibrator = (Vibrator) getContext().getSystemService(Context.VIBRATOR_SERVICE);
        long ms = 250;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            vibrator.vibrate(
                VibrationEffect.createOneShot(ms, VibrationEffect.DEFAULT_AMPLITUDE),
                VibrationAttributes.createForUsage(VibrationAttributes.USAGE_ALARM)
            );
        } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            vibrator.vibrate(
                VibrationEffect.createOneShot(ms, VibrationEffect.DEFAULT_AMPLITUDE),
                new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).build()
            );
        } else {
            vibrator.vibrate(ms);
        }
        call.resolve();
    }

    private boolean listen() {
        Sensor rotation = sensors.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR);
        if (rotation == null) rotation = sensors.getDefaultSensor(Sensor.TYPE_GEOMAGNETIC_ROTATION_VECTOR);
        if (rotation == null) return false;
        // Listened to only to learn when the compass needs calibrating
        Sensor magnet = sensors.getDefaultSensor(Sensor.TYPE_MAGNETIC_FIELD);
        if (magnet != null) sensors.registerListener(this, magnet, SensorManager.SENSOR_DELAY_NORMAL);
        return sensors.registerListener(this, rotation, SensorManager.SENSOR_DELAY_GAME);
    }

    @Override
    public void onSensorChanged(SensorEvent event) {
        if (event.sensor.getType() == Sensor.TYPE_MAGNETIC_FIELD) return;
        SensorManager.getRotationMatrixFromVector(matrix, event.values);
        int x = SensorManager.AXIS_X, y = SensorManager.AXIS_Y;
        switch (getActivity().getWindowManager().getDefaultDisplay().getRotation()) {
            case Surface.ROTATION_90: x = SensorManager.AXIS_Y; y = SensorManager.AXIS_MINUS_X; break;
            case Surface.ROTATION_180: x = SensorManager.AXIS_MINUS_X; y = SensorManager.AXIS_MINUS_Y; break;
            case Surface.ROTATION_270: x = SensorManager.AXIS_MINUS_Y; y = SensorManager.AXIS_X; break;
            default: break;
        }
        SensorManager.remapCoordinateSystem(matrix, x, y, screen);
        // Lying flat, the phone points where its top edge points; held upright, where its back points.
        // Adding the two directions (east, north) gives a steady answer at every tilt in between.
        double heading = Math.toDegrees(Math.atan2(screen[1] - screen[2], screen[4] - screen[5])) + declination;
        JSObject data = new JSObject();
        data.put("heading", (heading % 360 + 360) % 360);
        data.put("needsCalibration", poorAccuracy);
        notifyListeners("heading", data);
    }

    @Override
    public void onAccuracyChanged(Sensor sensor, int accuracy) {
        if (sensor.getType() == Sensor.TYPE_MAGNETIC_FIELD) {
            poorAccuracy = accuracy == SensorManager.SENSOR_STATUS_UNRELIABLE || accuracy == SensorManager.SENSOR_STATUS_ACCURACY_LOW;
        }
    }

    @Override
    protected void handleOnPause() {
        if (running) sensors.unregisterListener(this);
    }

    @Override
    protected void handleOnResume() {
        if (running) listen();
    }
}
