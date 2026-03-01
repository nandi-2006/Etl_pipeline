import pandas as pd
import json
import os

def process_flight_data(csv_path, output_json):
    print(f"Reading {csv_path}...")
    # Read the CSV in chunks if it's too large, but for summarization we can use low_memory=False
    # or just read specific columns to save memory.
    cols_to_use = [
        'FL_DATE', 'AIRLINE', 'AIRLINE_CODE', 'DEP_DELAY', 'ARR_DELAY', 
        'CANCELLED', 'DELAY_DUE_CARRIER', 'DELAY_DUE_WEATHER', 
        'DELAY_DUE_NAS', 'DELAY_DUE_SECURITY', 'DELAY_DUE_LATE_AIRCRAFT',
        'ORIGIN', 'DEST', 'DISTANCE'
    ]
    
    # Using chunks to handle large file safely
    chunk_size = 500000
    total_flights = 0
    total_cancelled = 0
    delay_reasons = {
        'Carrier': 0,
        'Weather': 0,
        'NAS': 0,
        'Security': 0,
        'Late Aircraft': 0
    }
    
    airline_stats = {}
    monthly_stats = {}
    routes = {}

    for chunk in pd.read_csv(csv_path, usecols=cols_to_use, chunksize=chunk_size):
        chunk['FL_DATE'] = pd.to_datetime(chunk['FL_DATE'])
        
        # Total counts
        total_flights += len(chunk)
        total_cancelled += chunk['CANCELLED'].sum()
        
        # Delay reasons
        delay_reasons['Carrier'] += chunk['DELAY_DUE_CARRIER'].sum()
        delay_reasons['Weather'] += chunk['DELAY_DUE_WEATHER'].sum()
        delay_reasons['NAS'] += chunk['DELAY_DUE_NAS'].sum()
        delay_reasons['Security'] += chunk['DELAY_DUE_SECURITY'].sum()
        delay_reasons['Late Aircraft'] += chunk['DELAY_DUE_LATE_AIRCRAFT'].sum()
        
        # Airline stats
        for airline, group in chunk.groupby('AIRLINE'):
            if airline not in airline_stats:
                airline_stats[airline] = {'flights': 0, 'delays': 0, 'cancelled': 0}
            airline_stats[airline]['flights'] += len(group)
            airline_stats[airline]['delays'] += (group['ARR_DELAY'] > 15).sum()
            airline_stats[airline]['cancelled'] += group['CANCELLED'].sum()

        # Monthly stats
        chunk['MONTH'] = chunk['FL_DATE'].dt.strftime('%Y-%m')
        for month, group in chunk.groupby('MONTH'):
            if month not in monthly_stats:
                monthly_stats[month] = {'flights': 0, 'avg_delay': 0}
            monthly_stats[month]['flights'] += len(group)
            monthly_stats[month]['avg_delay'] += group['ARR_DELAY'].fillna(0).sum()

        # Routes
        chunk['ROUTE'] = chunk['ORIGIN'] + '-' + chunk['DEST']
        route_counts = chunk['ROUTE'].value_counts()
        for route, count in route_counts.items():
            routes[route] = routes.get(route, 0) + count

    # Finalize Monthly Avg
    for month in monthly_stats:
        monthly_stats[month]['avg_delay'] /= monthly_stats[month]['flights']

    # Sort and limit
    top_routes = sorted(routes.items(), key=lambda x: x[1], reverse=True)[:10]

    # Sample for detailed list view
    # We'll re-read a small slice for the detailed list to keep JSON light
    detail_sample = []
    sample_size = 2000
    
    # Read first 2000 rows as a representative sample for the table
    df_sample = pd.read_csv(csv_path, usecols=cols_to_use, nrows=sample_size)
    df_sample['FL_DATE'] = pd.to_datetime(df_sample['FL_DATE']).dt.strftime('%Y-%m-%d')
    detail_sample = df_sample.fillna("").to_dict(orient='records')
    
    # Format for JSON
    summary = {
        'total_flights': int(total_flights),
        'total_cancelled': int(total_cancelled),
        'cancellation_rate': float(total_cancelled / total_flights if total_flights > 0 else 0),
        'delay_reasons': delay_reasons,
        'airline_performance': [
            {'name': k, 'flights': int(v['flights']), 'delay_rate': float(v['delays'] / v['flights'] if v['flights'] > 0 else 0)}
            for k, v in airline_stats.items()
        ],
        'monthly_trends': [
            {'month': k, 'flights': int(v['flights']), 'avg_delay': float(v['avg_delay'])}
            for k, v in sorted(monthly_stats.items())
        ],
        'top_routes': [{'route': k, 'count': int(v)} for k, v in top_routes],
        'flights_detail': detail_sample
    }

    with open(output_json, 'w') as f:
        json.dump(summary, f, indent=4)
        
    print(f"Summary and detailed sample saved to {output_json}")

if __name__ == "__main__":
    process_flight_data('flights_sample_3m.csv', 'summary_data.json')
