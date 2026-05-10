//
//  HealthKitBridge.m
//
//  Objective-C registration file for the HealthKitBridge Swift module.
//  RCT_EXTERN_MODULE / RCT_EXTERN_METHOD macros tell React Native's
//  bridge about the Swift class and its Promise-based methods.
//

#import <React/RCTBridgeModule.h>

@interface RCT_EXTERN_MODULE(HealthKitBridge, NSObject)

// ── Authorization ────────────────────────────────
RCT_EXTERN_METHOD(requestAuthorization:
                  (RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

// ── Availability ─────────────────────────────────
RCT_EXTERN_METHOD(isAvailable:
                  (RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

// ── Steps ────────────────────────────────────────
RCT_EXTERN_METHOD(getTodayStepCount:
                  (RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

RCT_EXTERN_METHOD(getWeeklySteps:
                  (RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

// ── Heart Rate ───────────────────────────────────
RCT_EXTERN_METHOD(getHeartRateSamples:
                  (int)limit
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

// ── Active Energy ────────────────────────────────
RCT_EXTERN_METHOD(getTodayActiveEnergy:
                  (RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

// ── Distance ─────────────────────────────────────
RCT_EXTERN_METHOD(getTodayDistance:
                  (RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

// ── Mindful Minutes ──────────────────────────────
RCT_EXTERN_METHOD(getTodayMindfulMinutes:
                  (RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

// ── Save Mindful Session ─────────────────────────
RCT_EXTERN_METHOD(saveMindfulSession:
                  (double)startTimestamp
                  endTimestamp:(double)endTimestamp
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

@end
