import os
import re
from Constants import NOW_KEYWORDS

def extract_string_without_date(filename):
    base_name = os.path.splitext(filename)[0]
    cleaned_name = re.sub(r'\d{4}-\d{2}-\d{2}T\d{2}_\d{2}_\d{2}\.\d{6}', '', base_name)
    return cleaned_name
