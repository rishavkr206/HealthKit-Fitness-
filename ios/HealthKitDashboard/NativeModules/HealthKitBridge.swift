import Foundation
import React

/// React Native bridge module that exposes HealthKitManager to JavaScript.
/// Every public method uses RCT_EXPORT-compatible signatures (Promise-based).
@objc(HealthKitBridge)
class HealthKitBridge: NSObject {

  private let manager = HealthKitManager.shared

  // MARK: – Module config

  /// Ensures the module runs on the main queue (required for some HK calls).
  @objc static func requiresMainQueueSetup() -> Bool {
    return false
  }

  // MARK: – Authorization

  @objc func requestAuthorization(
    _ resolve: @escaping RCTPromiseResolveBlock,
    rejecter reject: @escaping RCTPromiseRejectBlock
  ) {
    manager.requestAuthorization { success, error in
      if let error = error {
        reject("AUTH_ERROR", error.localizedDescription, error)
      } else {
        resolve(success)
      }
    }
  }

  // MARK: – Steps

  @objc func getTodayStepCount(
    _ resolve: @escaping RCTPromiseResolveBlock,
    rejecter reject: @escaping RCTPromiseRejectBlock
  ) {
    manager.fetchTodayStepCount { steps, error in
      if let error = error {
        reject("STEPS_ERROR", error.localizedDescription, error)
      } else {
        resolve(steps)
      }
    }
  }

  @objc func getWeeklySteps(
    _ resolve: @escaping RCTPromiseResolveBlock,
    rejecter reject: @escaping RCTPromiseRejectBlock
  ) {
    manager.fetchWeeklySteps { data, error in
      if let error = error {
        reject("WEEKLY_STEPS_ERROR", error.localizedDescription, error)
      } else {
        resolve(data)
      }
    }
  }

  // MARK: – Heart Rate

  @objc func getHeartRateSamples(
    _ limit: Int,
    resolver resolve: @escaping RCTPromiseResolveBlock,
    rejecter reject: @escaping RCTPromiseRejectBlock
  ) {
    manager.fetchHeartRateSamples(limit: limit) { samples, error in
      if let error = error {
        reject("HR_ERROR", error.localizedDescription, error)
      } else {
        resolve(samples)
      }
    }
  }

  // MARK: – Active Energy

  @objc func getTodayActiveEnergy(
    _ resolve: @escaping RCTPromiseResolveBlock,
    rejecter reject: @escaping RCTPromiseRejectBlock
  ) {
    manager.fetchTodayActiveEnergy { kcal, error in
      if let error = error {
        reject("ENERGY_ERROR", error.localizedDescription, error)
      } else {
        resolve(kcal)
      }
    }
  }

  // MARK: – Distance

  @objc func getTodayDistance(
    _ resolve: @escaping RCTPromiseResolveBlock,
    rejecter reject: @escaping RCTPromiseRejectBlock
  ) {
    manager.fetchTodayDistance { km, error in
      if let error = error {
        reject("DISTANCE_ERROR", error.localizedDescription, error)
      } else {
        resolve(km)
      }
    }
  }

  // MARK: – Mindful Minutes

  @objc func getTodayMindfulMinutes(
    _ resolve: @escaping RCTPromiseResolveBlock,
    rejecter reject: @escaping RCTPromiseRejectBlock
  ) {
    manager.fetchTodayMindfulMinutes { minutes, error in
      if let error = error {
        reject("MINDFUL_ERROR", error.localizedDescription, error)
      } else {
        resolve(minutes)
      }
    }
  }

  // MARK: – Save Mindful Session

  @objc func saveMindfulSession(
    _ startTimestamp: Double,
    endTimestamp: Double,
    resolver resolve: @escaping RCTPromiseResolveBlock,
    rejecter reject: @escaping RCTPromiseRejectBlock
  ) {
    let startDate = Date(timeIntervalSince1970: startTimestamp / 1000)
    let endDate   = Date(timeIntervalSince1970: endTimestamp / 1000)

    manager.saveMindfulSession(startDate: startDate, endDate: endDate) { success, error in
      if let error = error {
        reject("SAVE_MINDFUL_ERROR", error.localizedDescription, error)
      } else {
        resolve(success)
      }
    }
  }

  // MARK: – Availability check

  @objc func isAvailable(
    _ resolve: @escaping RCTPromiseResolveBlock,
    rejecter reject: @escaping RCTPromiseRejectBlock
  ) {
    resolve(manager.isAvailable)
  }
}
