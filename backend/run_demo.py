# run_demo.py
"""
Simple script to run the classification demo
Save this in your backend folder and run: python run_demo.py
"""

if __name__ == "__main__":
    try:
        from demo_classification import run_demo, fetch_data_from_gcp

        # Set these to your bucket and blob
        bucket_name = "your-bucket-name"
        blob_name = "your-data.json"
        credentials_path = "path/to/your/service-account.json"  # Optional
        data = fetch_data_from_gcp(bucket_name, blob_name, credentials_path)
        run_demo(data)
    except ImportError as e:
        print("❌ Import Error:", e)
        print("\n💡 Make sure both files are in the same directory:")
        print("  - demo_classification.py")
        print("  - run_demo.py")
    except Exception as e:
        print("❌ Error running demo:", e)
