# run_demo.py
"""
Simple script to run the classification demo
Save this in your backend folder and run: python run_demo.py
"""

if __name__ == "__main__":
    try:
        # Import and run the demo
        from demo_classification import run_demo
        run_demo()
    except ImportError as e:
        print("❌ Import Error:", e)
        print("\n💡 Make sure both files are in the same directory:")
        print("  - demo_classification.py")
        print("  - run_demo.py")
    except Exception as e:
        print("❌ Error running demo:", e)