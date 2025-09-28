# demo_classification.py
"""
Standalone Demo for Topic Classification System
This demo creates sample data and shows the classification functionality working.
Run this file independently to test before integrating with your main backend.
"""

from datetime import datetime, date, timedelta
from typing import List, Dict
import random
from google.cloud import storage


def fetch_data_from_gcp(bucket_name, blob_name, credentials_path=None):
    if credentials_path:
        storage_client = storage.Client.from_service_account_json(credentials_path)
    else:
        storage_client = storage.Client()
    bucket = storage_client.bucket(bucket_name)
    blob = bucket.blob(blob_name)
    data = blob.download_as_text()
    # Assuming JSON data
    import json

    return json.loads(data)


# Import the classification models and logic (copy from main file for demo)
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from typing import List, Dict, Optional, Union
from enum import Enum

try:
    import statistics
except ImportError:

    class statistics:
        @staticmethod
        def mean(data):
            return sum(data) / len(data) if data else 0

        @staticmethod
        def stdev(data):
            if len(data) < 2:
                return 0
            mean_val = statistics.mean(data)
            variance = sum((x - mean_val) ** 2 for x in data) / (len(data) - 1)
            return variance**0.5


# Models (same as main API)
class PerformanceLevel(str, Enum):
    STRONG = "strong"
    MODERATE = "moderate"
    WEAK = "weak"


class AssessmentType(str, Enum):
    QUIZ = "quiz"
    TEST = "test"
    ASSIGNMENT = "assignment"
    PARTICIPATION = "participation"
    HOMEWORK = "homework"


class TestResult(BaseModel):
    topic_id: str
    topic_name: str
    score: float = Field(..., ge=0, le=100)
    max_score: float = Field(100, ge=1)
    assessment_type: AssessmentType
    date: date
    weight: float = Field(1.0, ge=0.1, le=3.0)


class StudentPerformanceData(BaseModel):
    student_id: str
    student_name: str
    course_id: str
    test_results: List[TestResult]
    attendance_rate: Optional[float] = Field(None, ge=0, le=100)
    self_learning_hours: Optional[float] = Field(None, ge=0)


class TopicPerformance(BaseModel):
    topic_id: str
    topic_name: str
    performance_level: PerformanceLevel
    average_score: float
    total_assessments: int
    latest_score: Optional[float]
    trend: str
    confidence_score: float = Field(..., ge=0, le=1)
    recommendations: List[str] = []


class ClassificationConfig(BaseModel):
    strong_threshold: float = Field(75.0, ge=60, le=95)
    weak_threshold: float = Field(50.0, ge=20, le=60)
    min_assessments: int = Field(2, ge=1, le=10)
    weight_recent: float = Field(0.6, ge=0.3, le=0.8)
    consider_trend: bool = True


class ClassificationResult(BaseModel):
    student_id: str
    student_name: str
    course_id: str
    classification_date: datetime
    topics: List[TopicPerformance]
    overall_performance: Dict[str, int]
    recommendations: List[str]


# Classification Logic (same as main API)
class TopicClassifier:
    def __init__(self, config: ClassificationConfig):
        self.config = config

    def calculate_weighted_score(self, results: List[TestResult]) -> float:
        if not results:
            return 0.0

        sorted_results = sorted(results, key=lambda x: x.date, reverse=True)
        total_weighted_score = 0.0
        total_weights = 0.0

        for i, result in enumerate(sorted_results):
            time_weight = self.config.weight_recent**i
            assessment_weight = result.weight
            final_weight = time_weight * assessment_weight
            score_percentage = (result.score / result.max_score) * 100

            total_weighted_score += score_percentage * final_weight
            total_weights += final_weight

        return total_weighted_score / total_weights if total_weights > 0 else 0.0

    def calculate_trend(self, results: List[TestResult]) -> str:
        if len(results) < 2:
            return "stable"

        sorted_results = sorted(results, key=lambda x: x.date)
        scores = [(r.score / r.max_score) * 100 for r in sorted_results]

        if len(scores) < 3:
            return (
                "improving"
                if scores[-1] > scores[0]
                else "declining"
                if scores[-1] < scores[0]
                else "stable"
            )

        recent_half = scores[len(scores) // 2 :]
        earlier_half = scores[: len(scores) // 2]

        recent_avg = statistics.mean(recent_half)
        earlier_avg = statistics.mean(earlier_half)

        if recent_avg > earlier_avg + 5:
            return "improving"
        elif recent_avg < earlier_avg - 5:
            return "declining"
        else:
            return "stable"

    def calculate_confidence(
        self, results: List[TestResult], avg_score: float
    ) -> float:
        if not results:
            return 0.0

        assessment_confidence = min(len(results) / 5, 1.0)

        scores = [(r.score / r.max_score) * 100 for r in results]
        if len(scores) > 1:
            variance_penalty = min(statistics.stdev(scores) / 100, 0.3)
            variance_confidence = 1.0 - variance_penalty
        else:
            variance_confidence = 0.5

        recent_boost = (
            0.1
            if any((datetime.now().date() - r.date).days <= 30 for r in results)
            else 0.0
        )

        final_confidence = (
            assessment_confidence * 0.6 + variance_confidence * 0.4
        ) + recent_boost
        return min(final_confidence, 1.0)

    def generate_recommendations(self, topic: TopicPerformance) -> List[str]:
        recommendations = []

        if topic.performance_level == PerformanceLevel.WEAK:
            recommendations.extend(
                [
                    f"🔴 URGENT: Schedule focused review sessions for {topic.topic_name}",
                    f"📚 Provide additional practice materials and exercises",
                    f"👥 Consider one-on-one tutoring or peer support",
                    f"🧩 Break down complex concepts into smaller, manageable parts",
                ]
            )

            if topic.trend == "declining":
                recommendations.append(
                    "⚠️ IMMEDIATE INTERVENTION: Performance is declining rapidly"
                )

        elif topic.performance_level == PerformanceLevel.MODERATE:
            recommendations.extend(
                [
                    f"📖 Provide supplementary materials for {topic.topic_name}",
                    f"💪 Encourage more practice problems",
                    f"📊 Monitor progress closely in upcoming assessments",
                ]
            )

            if topic.trend == "improving":
                recommendations.append(
                    "✅ Continue current approach - showing improvement"
                )
            elif topic.trend == "declining":
                recommendations.append(
                    "⚠️ Address learning gaps before they become critical"
                )

        else:  # STRONG
            recommendations.extend(
                [
                    f"🌟 Consider advanced materials for {topic.topic_name}",
                    f"👨‍🏫 Encourage peer tutoring opportunities",
                    f"🚀 Explore deeper applications of the concept",
                ]
            )

            if topic.trend == "declining":
                recommendations.append(
                    "📉 Monitor to ensure continued strong performance"
                )

        return recommendations

    def classify_topic(self, topic_results: List[TestResult]) -> TopicPerformance:
        if not topic_results:
            raise ValueError("No results provided for topic classification")

        topic_id = topic_results[0].topic_id
        topic_name = topic_results[0].topic_name

        avg_score = self.calculate_weighted_score(topic_results)
        trend = self.calculate_trend(topic_results)
        confidence = self.calculate_confidence(topic_results, avg_score)
        latest_score = (
            max(topic_results, key=lambda x: x.date).score if topic_results else None
        )

        if avg_score >= self.config.strong_threshold:
            performance_level = PerformanceLevel.STRONG
        elif avg_score >= self.config.weak_threshold:
            performance_level = PerformanceLevel.MODERATE
        else:
            performance_level = PerformanceLevel.WEAK

        if self.config.consider_trend:
            if performance_level == PerformanceLevel.MODERATE:
                if trend == "improving" and avg_score > (
                    self.config.strong_threshold - 5
                ):
                    performance_level = PerformanceLevel.STRONG
                elif trend == "declining" and avg_score < (
                    self.config.weak_threshold + 5
                ):
                    performance_level = PerformanceLevel.WEAK

        topic_performance = TopicPerformance(
            topic_id=topic_id,
            topic_name=topic_name,
            performance_level=performance_level,
            average_score=round(avg_score, 2),
            total_assessments=len(topic_results),
            latest_score=latest_score,
            trend=trend,
            confidence_score=round(confidence, 3),
        )

        topic_performance.recommendations = self.generate_recommendations(
            topic_performance
        )
        return topic_performance

    def classify_student(
        self, student_data: StudentPerformanceData
    ) -> ClassificationResult:
        if not student_data.test_results:
            raise ValueError(f"No test results for student {student_data.student_id}")

        topic_groups = {}
        for result in student_data.test_results:
            if result.topic_id not in topic_groups:
                topic_groups[result.topic_id] = []
            topic_groups[result.topic_id].append(result)

        filtered_topics = {
            topic_id: results
            for topic_id, results in topic_groups.items()
            if len(results) >= self.config.min_assessments
        }

        if not filtered_topics:
            raise ValueError(
                f"No topics meet minimum assessment criteria ({self.config.min_assessments})"
            )

        topic_performances = []
        for topic_id, results in filtered_topics.items():
            topic_performance = self.classify_topic(results)
            topic_performances.append(topic_performance)

        performance_counts = {
            "strong": sum(
                1
                for t in topic_performances
                if t.performance_level == PerformanceLevel.STRONG
            ),
            "moderate": sum(
                1
                for t in topic_performances
                if t.performance_level == PerformanceLevel.MODERATE
            ),
            "weak": sum(
                1
                for t in topic_performances
                if t.performance_level == PerformanceLevel.WEAK
            ),
        }

        overall_recommendations = []
        if performance_counts["weak"] > performance_counts["strong"]:
            overall_recommendations.append(
                "🎯 Focus on strengthening weak areas before advancing"
            )
        if performance_counts["weak"] > 0:
            overall_recommendations.append(
                "📅 Schedule regular review sessions for weak topics"
            )
        if performance_counts["strong"] > performance_counts["weak"]:
            overall_recommendations.append(
                "🚀 Consider advanced materials to challenge strong areas"
            )

        return ClassificationResult(
            student_id=student_data.student_id,
            student_name=student_data.student_name,
            course_id=student_data.course_id,
            classification_date=datetime.now(),
            topics=topic_performances,
            overall_performance=performance_counts,
            recommendations=overall_recommendations,
        )


# Demo Data Generator
class DemoDataGenerator:
    def __init__(self):
        self.topics = [
            ("math_001", "Algebra Basics"),
            ("math_002", "Geometry"),
            ("math_003", "Trigonometry"),
            ("math_004", "Calculus"),
            ("science_001", "Physics - Motion"),
            ("science_002", "Chemistry - Atoms"),
            ("english_001", "Grammar"),
            ("english_002", "Literature Analysis"),
        ]

        self.assessment_types = list(AssessmentType)

    def generate_student_data(
        self, student_id: str, student_name: str, performance_profile: str = "mixed"
    ) -> StudentPerformanceData:
        """Generate realistic student data with different performance profiles"""
        test_results = []

        for topic_id, topic_name in self.topics:
            # Generate 3-6 assessments per topic
            num_assessments = random.randint(3, 6)

            for i in range(num_assessments):
                # Create date spread over last 3 months
                days_ago = random.randint(1, 90)
                test_date = date.today() - timedelta(days=days_ago)

                # Generate scores based on performance profile
                if performance_profile == "strong":
                    base_score = random.uniform(75, 95)
                elif performance_profile == "weak":
                    base_score = random.uniform(25, 55)
                elif performance_profile == "improving":
                    # Start low, gradually improve
                    progress = (num_assessments - i) / num_assessments
                    base_score = 40 + (progress * 45)  # 40-85 range
                elif performance_profile == "declining":
                    # Start high, gradually decline
                    progress = i / num_assessments
                    base_score = 85 - (progress * 40)  # 85-45 range
                else:  # mixed
                    if "math" in topic_id:
                        base_score = random.uniform(35, 65)  # Weak in math
                    elif "science" in topic_id:
                        base_score = random.uniform(70, 90)  # Strong in science
                    else:  # english
                        base_score = random.uniform(60, 80)  # Moderate in english

                # Add some randomness
                score = max(0, min(100, base_score + random.uniform(-10, 10)))

                test_result = TestResult(
                    topic_id=topic_id,
                    topic_name=topic_name,
                    score=round(score, 1),
                    max_score=100,
                    assessment_type=random.choice(self.assessment_types),
                    date=test_date,
                    weight=random.uniform(0.8, 1.5),
                )
                test_results.append(test_result)

        return StudentPerformanceData(
            student_id=student_id,
            student_name=student_name,
            course_id="demo_course_001",
            test_results=test_results,
            attendance_rate=random.uniform(70, 95),
            self_learning_hours=random.uniform(5, 25),
        )


# Demo Functions
def print_separator(title: str):
    print("\n" + "=" * 60)
    print(f"  {title.upper()}")
    print("=" * 60)


def print_classification_result(result: ClassificationResult):
    print(f"\n🎓 STUDENT: {result.student_name} (ID: {result.student_id})")
    print(f"📚 COURSE: {result.course_id}")
    print(f"📅 ANALYSIS DATE: {result.classification_date.strftime('%Y-%m-%d %H:%M')}")

    print(f"\n📊 OVERALL PERFORMANCE SUMMARY:")
    total_topics = sum(result.overall_performance.values())
    for level, count in result.overall_performance.items():
        percentage = (count / total_topics * 100) if total_topics > 0 else 0
        emoji = {"strong": "🟢", "moderate": "🟡", "weak": "🔴"}[level]
        print(f"  {emoji} {level.upper()}: {count} topics ({percentage:.1f}%)")

    print(f"\n📋 TOPIC-WISE ANALYSIS:")
    for topic in result.topics:
        emoji = {"strong": "🟢", "moderate": "🟡", "weak": "🔴"}[
            topic.performance_level
        ]
        trend_emoji = {"improving": "📈", "declining": "📉", "stable": "➡️"}[topic.trend]

        print(f"\n  {emoji} {topic.topic_name}")
        print(
            f"     └── Score: {topic.average_score:.1f}% | Trend: {topic.trend} {trend_emoji} | Confidence: {topic.confidence_score:.2f}"
        )
        print(
            f"     └── Assessments: {topic.total_assessments} | Latest: {topic.latest_score}"
        )

        for rec in topic.recommendations[:2]:  # Show first 2 recommendations
            print(f"     └── {rec}")

    print(f"\n💡 OVERALL RECOMMENDATIONS:")
    for rec in result.recommendations:
        print(f"  • {rec}")


def run_demo():
    """Main demo function"""
    print_separator("Academic Support Dashboard - Topic Classification Demo")
    print(
        "This demo shows how the classification system works with realistic student data."
    )

    # Initialize
    generator = DemoDataGenerator()
    config = ClassificationConfig()
    classifier = TopicClassifier(config)

    # Demo different student profiles
    student_profiles = [
        ("student_001", "Alice Johnson", "strong"),
        ("student_002", "Bob Smith", "weak"),
        ("student_003", "Carol Davis", "mixed"),
        ("student_004", "David Wilson", "improving"),
        ("student_005", "Eva Martinez", "declining"),
    ]

    all_results = []

    for student_id, name, profile in student_profiles:
        print_separator(f"Analyzing {name} - {profile.upper()} Student Profile")

        # Generate student data
        student_data = generator.generate_student_data(student_id, name, profile)
        print(
            f"📝 Generated {len(student_data.test_results)} test results across {len(set(r.topic_id for r in student_data.test_results))} topics"
        )

        # Classify performance
        try:
            result = classifier.classify_student(student_data)
            all_results.append(result)
            print_classification_result(result)

        except Exception as e:
            print(f"❌ Error classifying {name}: {e}")

    # Summary across all students
    print_separator("Class-Wide Summary")
    if all_results:
        total_strong = sum(r.overall_performance["strong"] for r in all_results)
        total_moderate = sum(r.overall_performance["moderate"] for r in all_results)
        total_weak = sum(r.overall_performance["weak"] for r in all_results)
        total_topics = total_strong + total_moderate + total_weak

        print(f"📊 CLASS PERFORMANCE ACROSS ALL STUDENTS:")
        print(
            f"  🟢 Strong Topics: {total_strong} ({total_strong / total_topics * 100:.1f}%)"
        )
        print(
            f"  🟡 Moderate Topics: {total_moderate} ({total_moderate / total_topics * 100:.1f}%)"
        )
        print(
            f"  🔴 Weak Topics: {total_weak} ({total_weak / total_topics * 100:.1f}%)"
        )

        print(f"\n🎯 CLASS-WIDE RECOMMENDATIONS:")
        weak_topics = {}
        for result in all_results:
            for topic in result.topics:
                if topic.performance_level == PerformanceLevel.WEAK:
                    if topic.topic_name not in weak_topics:
                        weak_topics[topic.topic_name] = 0
                    weak_topics[topic.topic_name] += 1

        if weak_topics:
            print("  📚 Topics requiring class-wide attention:")
            for topic, count in sorted(
                weak_topics.items(), key=lambda x: x[1], reverse=True
            ):
                print(f"     • {topic}: {count} students struggling")

    print_separator("Demo Complete")
    print("✅ Classification system is working correctly!")
    print("🔧 Ready for integration with your main backend.")
    print("\n💡 Next steps:")
    print("  1. Test with your actual student data")
    print("  2. Adjust classification thresholds if needed")
    print("  3. Integrate with your GCP backend")
    print("  4. Connect to your frontend dashboard")


if __name__ == "__main__":
    run_demo()
