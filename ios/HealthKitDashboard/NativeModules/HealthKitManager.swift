import Foundation
import HealthKit

/// Pure Swift API for HealthKit queries.
/// No React Native dependency – keeps business logic testable in isolation.
final class HealthKitManager {

  // MARK: – Singleton

  static let shared = HealthKitManager()
  private let healthStore = HKHealthStore()

  private init() {}

  // MARK: – Availability

  var isAvailable: Bool {
    HKHealthStore.isHealthDataAvailable()
  }

  // MARK: – Authorization

  /// Request authorization for the data types the dashboard needs.
  func requestAuthorization(completion: @escaping (Bool, Error?) -> Void) {
    guard isAvailable else {
      completion(false, NSError(
        domain: "HealthKitManager",
        code: 1,
        userInfo: [NSLocalizedDescriptionKey: "HealthKit is not available on this device."]
      ))
      return
    }

    let readTypes: Set<HKObjectType> = [
      HKQuantityType.quantityType(forIdentifier: .stepCount)!,
      HKQuantityType.quantityType(forIdentifier: .heartRate)!,
      HKQuantityType.quantityType(forIdentifier: .activeEnergyBurned)!,
      HKQuantityType.quantityType(forIdentifier: .distanceWalkingRunning)!,
      HKCategoryType.categoryType(forIdentifier: .mindfulSession)!
    ]

    let writeTypes: Set<HKSampleType> = [
      HKCategoryType.categoryType(forIdentifier: .mindfulSession)!
    ]

    healthStore.requestAuthorization(toShare: writeTypes, read: readTypes) { success, error in
      completion(success, error)
    }
  }

  // MARK: – Step Count (Today)

  func fetchTodayStepCount(completion: @escaping (Double, Error?) -> Void) {
    let stepsType = HKQuantityType.quantityType(forIdentifier: .stepCount)!
    let predicate = predicateForToday()

    let query = HKStatisticsQuery(
      quantityType: stepsType,
      quantitySamplePredicate: predicate,
      options: .cumulativeSum
    ) { _, result, error in
      guard let sum = result?.sumQuantity() else {
        completion(0, error)
        return
      }
      completion(sum.doubleValue(for: .count()), nil)
    }
    healthStore.execute(query)
  }

  // MARK: – Heart Rate (Latest Samples)

  func fetchHeartRateSamples(limit: Int = 20, completion: @escaping ([[String: Any]], Error?) -> Void) {
    let hrType = HKQuantityType.quantityType(forIdentifier: .heartRate)!
    let sortDescriptor = NSSortDescriptor(key: HKSampleSortIdentifierStartDate, ascending: false)

    let query = HKSampleQuery(
      sampleType: hrType,
      predicate: predicateForToday(),
      limit: limit,
      sortDescriptors: [sortDescriptor]
    ) { _, samples, error in
      guard let samples = samples as? [HKQuantitySample] else {
        completion([], error)
        return
      }

      let mapped: [[String: Any]] = samples.map { sample in
        let bpm = sample.quantity.doubleValue(for: HKUnit.count().unitDivided(by: .minute()))
        return [
          "bpm": bpm,
          "timestamp": ISO8601DateFormatter().string(from: sample.startDate)
        ]
      }
      completion(mapped, nil)
    }
    healthStore.execute(query)
  }

  // MARK: – Active Energy Burned (Today)

  func fetchTodayActiveEnergy(completion: @escaping (Double, Error?) -> Void) {
    let energyType = HKQuantityType.quantityType(forIdentifier: .activeEnergyBurned)!

    let query = HKStatisticsQuery(
      quantityType: energyType,
      quantitySamplePredicate: predicateForToday(),
      options: .cumulativeSum
    ) { _, result, error in
      guard let sum = result?.sumQuantity() else {
        completion(0, error)
        return
      }
      completion(sum.doubleValue(for: .kilocalorie()), nil)
    }
    healthStore.execute(query)
  }

  // MARK: – Distance Walking / Running (Today)

  func fetchTodayDistance(completion: @escaping (Double, Error?) -> Void) {
    let distType = HKQuantityType.quantityType(forIdentifier: .distanceWalkingRunning)!

    let query = HKStatisticsQuery(
      quantityType: distType,
      quantitySamplePredicate: predicateForToday(),
      options: .cumulativeSum
    ) { _, result, error in
      guard let sum = result?.sumQuantity() else {
        completion(0, error)
        return
      }
      completion(sum.doubleValue(for: .meterUnit(with: .kilo)), nil)
    }
    healthStore.execute(query)
  }

  // MARK: – Mindful Minutes (Today)

  func fetchTodayMindfulMinutes(completion: @escaping (Double, Error?) -> Void) {
    let mindfulType = HKCategoryType.categoryType(forIdentifier: .mindfulSession)!

    let query = HKSampleQuery(
      sampleType: mindfulType,
      predicate: predicateForToday(),
      limit: HKObjectQueryNoLimit,
      sortDescriptors: nil
    ) { _, samples, error in
      guard let samples = samples else {
        completion(0, error)
        return
      }
      let totalSeconds = samples.reduce(0.0) { acc, sample in
        acc + sample.endDate.timeIntervalSince(sample.startDate)
      }
      completion(totalSeconds / 60.0, nil)
    }
    healthStore.execute(query)
  }

  // MARK: – Save Mindful Session

  func saveMindfulSession(startDate: Date, endDate: Date, completion: @escaping (Bool, Error?) -> Void) {
    let mindfulType = HKCategoryType.categoryType(forIdentifier: .mindfulSession)!
    let sample = HKCategorySample(
      type: mindfulType,
      value: HKCategoryValue.notApplicable.rawValue,
      start: startDate,
      end: endDate
    )
    healthStore.save(sample) { success, error in
      completion(success, error)
    }
  }

  // MARK: – Weekly Step History

  func fetchWeeklySteps(completion: @escaping ([[String: Any]], Error?) -> Void) {
    let stepsType = HKQuantityType.quantityType(forIdentifier: .stepCount)!
    let calendar = Calendar.current
    let now = Date()
    guard let startOfWeek = calendar.date(byAdding: .day, value: -6, to: calendar.startOfDay(for: now)) else {
      completion([], nil)
      return
    }

    let daily = DateComponents(day: 1)
    let predicate = HKQuery.predicateForSamples(withStart: startOfWeek, end: now, options: .strictStartDate)

    let query = HKStatisticsCollectionQuery(
      quantityType: stepsType,
      quantitySamplePredicate: predicate,
      options: .cumulativeSum,
      anchorDate: startOfWeek,
      intervalComponents: daily
    )

    query.initialResultsHandler = { _, results, error in
      guard let results = results else {
        completion([], error)
        return
      }

      var data: [[String: Any]] = []
      results.enumerateStatistics(from: startOfWeek, to: now) { statistics, _ in
        let steps = statistics.sumQuantity()?.doubleValue(for: .count()) ?? 0
        let dateStr = ISO8601DateFormatter().string(from: statistics.startDate)
        data.append(["date": dateStr, "steps": steps])
      }
      completion(data, nil)
    }
    healthStore.execute(query)
  }

  // MARK: – Helpers

  private func predicateForToday() -> NSPredicate {
    let calendar = Calendar.current
    let startOfDay = calendar.startOfDay(for: Date())
    return HKQuery.predicateForSamples(withStart: startOfDay, end: Date(), options: .strictStartDate)
  }
}
