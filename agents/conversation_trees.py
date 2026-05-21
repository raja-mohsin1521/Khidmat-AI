CONVERSATION_TREES = {
    'ac_technician': [
        {
            'id': 'q1',
            'text_ur': 'AC mein kya masla hai?',
            'text_en': 'What is the problem with your AC?',
            'input_type': 'choice',
            'options_ur': ['Thanda nahi kar raha', 'Awaaz aa rahi hai', 'Band hai', 'Gas chahiye', 'Service'],
            'options_en': ['Not cooling', 'Making noise', 'Not turning on', 'Gas refill', 'Annual service'],
            'impacts': ['complexity', 'price'],
            'next': 'q2'
        },
        {
            'id': 'q2',
            'text_ur': 'Kitne units hain?',
            'text_en': 'How many units?',
            'input_type': 'number',
            'impacts': ['price', 'duration'],
            'next': 'q3'
        },
        {
            'id': 'q3',
            'text_ur': 'Aakhri service kab hui thi?',
            'text_en': 'When was the last service?',
            'input_type': 'text',
            'impacts': ['complexity'],
            'next': 'q4'
        },
        {
            'id': 'q4',
            'text_ur': 'Kab tak techician chahiye?',
            'text_en': 'When do you need the technician?',
            'input_type': 'time',
            'impacts': ['urgency', 'price'],
            'next': 'q5'
        },
        {
            'id': 'q5',
            'text_ur': 'Aapka budget kitna hai?',
            'text_en': 'What is your budget?',
            'input_type': 'number',
            'impacts': ['price'],
            'next': None
        }
    ],
    'plumber': [
        {
            'id': 'q1',
            'text_ur': 'Plumbing mein kya masla hai?',
            'text_en': 'What is the plumbing issue?',
            'input_type': 'choice',
            'options_ur': ['Leakage', 'Pani nahi aa raha', 'Fitting lagwani hai', 'Drainage masla'],
            'options_en': ['Leakage', 'No water', 'New fitting', 'Drainage issue'],
            'impacts': ['complexity', 'price'],
            'next': 'q2'
        },
        {
            'id': 'q2',
            'text_ur': 'Ghar mein kahan masla hai?',
            'text_en': 'Where in the house is the issue?',
            'input_type': 'text',
            'impacts': [],
            'next': 'q3'
        },
        {
            'id': 'q3',
            'text_ur': 'Masla kitna shadeed hai?',
            'text_en': 'How severe is the issue?',
            'input_type': 'choice',
            'options_ur': ['Kam', 'Darmiyana', 'Bohat zyada'],
            'options_en': ['Low', 'Medium', 'High'],
            'impacts': ['urgency', 'price'],
            'next': 'q4'
        },
        {
            'id': 'q4',
            'text_ur': 'Behtareen waqt kab hai?',
            'text_en': 'What is the preferred time?',
            'input_type': 'time',
            'impacts': ['urgency'],
            'next': 'q5'
        },
        {
            'id': 'q5',
            'text_ur': 'Aapka budget?',
            'text_en': 'Your budget?',
            'input_type': 'number',
            'impacts': ['price'],
            'next': None
        }
    ],
    'electrician': [
        {
            'id': 'q1',
            'text_ur': 'Bijli ka kya kaam hai?',
            'text_en': 'What electrical work is needed?',
            'input_type': 'choice',
            'options_ur': ['Wiring', 'Appliance repair', 'Inverter/UPS', 'Solar', 'Naya connection'],
            'options_en': ['Wiring', 'Appliance repair', 'Inverter/UPS', 'Solar', 'New connection'],
            'impacts': ['complexity', 'price'],
            'next': 'q2'
        },
        {
            'id': 'q2',
            'text_ur': 'Kaunsa hissa mutasir hai?',
            'text_en': 'Which area is affected?',
            'input_type': 'text',
            'impacts': [],
            'next': 'q3'
        },
        {
            'id': 'q3',
            'text_ur': 'Kitni jaldi chahiye?',
            'text_en': 'How urgent is it?',
            'input_type': 'choice',
            'options_ur': ['Abhi', 'Aaj hi', 'Kal tak'],
            'options_en': ['Immediate', 'Today', 'By tomorrow'],
            'impacts': ['urgency', 'price'],
            'next': 'q4'
        },
        {
            'id': 'q4',
            'text_ur': 'Waqt bataein?',
            'text_en': 'Specify time?',
            'input_type': 'time',
            'impacts': [],
            'next': 'q5'
        },
        {
            'id': 'q5',
            'text_ur': 'Budget?',
            'text_en': 'Budget?',
            'input_type': 'number',
            'impacts': ['price'],
            'next': None
        }
    ],
    'mechanic': [
        {
            'id': 'q1',
            'text_ur': 'Gaari ki qism?',
            'text_en': 'Vehicle type?',
            'input_type': 'choice',
            'options_ur': ['Car', 'Bike', 'Rickshaw'],
            'options_en': ['Car', 'Bike', 'Rickshaw'],
            'impacts': ['price'],
            'next': 'q2'
        },
        {
            'id': 'q2',
            'text_ur': 'Kya masla hai?',
            'text_en': 'What is the problem?',
            'input_type': 'text',
            'impacts': ['complexity'],
            'next': 'q3'
        },
        {
            'id': 'q3',
            'text_ur': 'Aakhri tuning kab hui?',
            'text_en': 'Last tuning date?',
            'input_type': 'text',
            'impacts': [],
            'next': 'q4'
        },
        {
            'id': 'q4',
            'text_ur': 'Kahan kaam karwana hai?',
            'text_en': 'Where to perform the work?',
            'input_type': 'choice',
            'options_ur': ['Ghar par', 'Workshop par'],
            'options_en': ['At home', 'At workshop'],
            'impacts': ['price'],
            'next': 'q5'
        },
        {
            'id': 'q5',
            'text_ur': 'Budget?',
            'text_en': 'Budget?',
            'input_type': 'number',
            'impacts': ['price'],
            'next': None
        }
    ],
    'tutor': [
        {
            'id': 'q1',
            'text_ur': 'Kaunsa mazmoon?',
            'text_en': 'Which subject?',
            'input_type': 'text',
            'impacts': ['price'],
            'next': 'q2'
        },
        {
            'id': 'q2',
            'text_ur': 'Talib-e-ilm ki class?',
            'text_en': 'Student grade?',
            'input_type': 'text',
            'impacts': ['price'],
            'next': 'q3'
        },
        {
            'id': 'q3',
            'text_ur': 'Hafte mein kitne din?',
            'text_en': 'Sessions per week?',
            'input_type': 'number',
            'impacts': ['price'],
            'next': 'q4'
        },
        {
            'id': 'q4',
            'text_ur': 'Ghar par ya online?',
            'text_en': 'Home or Online?',
            'input_type': 'choice',
            'options_ur': ['Ghar par', 'Online'],
            'options_en': ['At home', 'Online'],
            'impacts': ['price'],
            'next': 'q5'
        },
        {
            'id': 'q5',
            'text_ur': 'Fee per session?',
            'text_en': 'Budget per session?',
            'input_type': 'number',
            'impacts': ['price'],
            'next': None
        }
    ],
    'beautician': [
        {
            'id': 'q1',
            'text_ur': 'Kaunsi service chahiye?',
            'text_en': 'Which service is needed?',
            'input_type': 'choice',
            'options_ur': ['Bridal', 'Baal', 'Facial', 'Nails', 'Mehndi'],
            'options_en': ['Bridal', 'Hair', 'Facial', 'Nails', 'Mehndi'],
            'impacts': ['price', 'duration'],
            'next': 'q2'
        },
        {
            'id': 'q2',
            'text_ur': 'Kahan chahiye?',
            'text_en': 'Where?',
            'input_type': 'choice',
            'options_ur': ['Ghar par', 'Salon par'],
            'options_en': ['At home', 'At salon'],
            'impacts': ['price'],
            'next': 'q3'
        },
        {
            'id': 'q3',
            'text_ur': 'Din aur waqt?',
            'text_en': 'Date and time?',
            'input_type': 'time',
            'impacts': [],
            'next': 'q4'
        },
        {
            'id': 'q4',
            'text_ur': 'Budget?',
            'text_en': 'Budget?',
            'input_type': 'number',
            'impacts': ['price'],
            'next': None
        }
    ],
    'carpenter': [
        {
            'id': 'q1',
            'text_ur': 'Kaam ki qism?',
            'text_en': 'Type of job?',
            'input_type': 'choice',
            'options_ur': ['Furniture', 'Darwaza', 'Khirki', 'Custom design'],
            'options_en': ['Furniture', 'Door', 'Window', 'Custom design'],
            'impacts': ['complexity', 'price'],
            'next': 'q2'
        },
        {
            'id': 'q2',
            'text_ur': 'Lakri ki qism?',
            'text_en': 'Material preference?',
            'input_type': 'text',
            'impacts': ['price'],
            'next': 'q3'
        },
        {
            'id': 'q3',
            'text_ur': 'Size ya paimaish?',
            'text_en': 'Dimensions/Scale?',
            'input_type': 'text',
            'impacts': ['duration'],
            'next': 'q4'
        },
        {
            'id': 'q4',
            'text_ur': 'Budget?',
            'text_en': 'Budget?',
            'input_type': 'number',
            'impacts': ['price'],
            'next': None
        }
    ],
    'painter': [
        {
            'id': 'q1',
            'text_ur': 'Kahan paint karwana hai?',
            'text_en': 'Where to paint?',
            'input_type': 'choice',
            'options_ur': ['Andar', 'Bahar', 'Dono'],
            'options_en': ['Interior', 'Exterior', 'Both'],
            'impacts': ['price', 'duration'],
            'next': 'q2'
        },
        {
            'id': 'q2',
            'text_ur': 'Sq feet ka andaza?',
            'text_en': 'Estimated sq feet?',
            'input_type': 'number',
            'impacts': ['price', 'duration'],
            'next': 'q3'
        },
        {
            'id': 'q3',
            'text_ur': 'Paint ki quality?',
            'text_en': 'Paint quality preference?',
            'input_type': 'choice',
            'options_ur': ['Sasta', 'Acha', 'Premium'],
            'options_en': ['Economy', 'Standard', 'Premium'],
            'impacts': ['price'],
            'next': 'q4'
        },
        {
            'id': 'q4',
            'text_ur': 'Kab tak mukammal karna hai?',
            'text_en': 'Timeline?',
            'input_type': 'text',
            'impacts': ['urgency'],
            'next': None
        }
    ],
    'appliance_repair': [
        {
            'id': 'q1',
            'text_ur': 'Kaunsi machine hai?',
            'text_en': 'What appliance is it?',
            'input_type': 'choice',
            'options_ur': ['Fridge', 'Washer', 'Microwave', 'TV', 'Other'],
            'options_en': ['Fridge', 'Washer', 'Microwave', 'TV', 'Other'],
            'impacts': ['price'],
            'next': 'q2'
        },
        {
            'id': 'q2',
            'text_ur': 'Brand ka naam?',
            'text_en': 'Brand name?',
            'input_type': 'text',
            'impacts': [],
            'next': 'q3'
        },
        {
            'id': 'q3',
            'text_ur': 'Kya masla hai?',
            'text_en': 'What is the problem?',
            'input_type': 'text',
            'impacts': ['complexity'],
            'next': 'q4'
        },
        {
            'id': 'q4',
            'text_ur': 'Kitni jaldi chahiye?',
            'text_en': 'How urgent?',
            'input_type': 'choice',
            'options_ur': ['Aaj hi', 'Kal tak'],
            'options_en': ['Today', 'By tomorrow'],
            'impacts': ['urgency', 'price'],
            'next': None
        }
    ],
    'security_guard': [
        {
            'id': 'q1',
            'text_ur': 'Kis maqsad ke liye?',
            'text_en': 'For what purpose?',
            'input_type': 'choice',
            'options_ur': ['Event', 'Ghar', 'Commercial'],
            'options_en': ['Event', 'Residential', 'Commercial'],
            'impacts': ['price'],
            'next': 'q2'
        },
        {
            'id': 'q2',
            'text_ur': 'Kitne dinon ke liye?',
            'text_en': 'For how many days?',
            'input_type': 'number',
            'impacts': ['price'],
            'next': 'q3'
        },
        {
            'id': 'q3',
            'text_ur': 'Kitne guards chahiye?',
            'text_en': 'How many guards?',
            'input_type': 'number',
            'impacts': ['price'],
            'next': 'q4'
        },
        {
            'id': 'q4',
            'text_ur': 'Kab se start karna hai?',
            'text_en': 'Start date?',
            'input_type': 'time',
            'impacts': [],
            'next': None
        }
    ],
    'gardener': [
        {
            'id': 'q1',
            'text_ur': 'Bagh ka size?',
            'text_en': 'Garden size?',
            'input_type': 'choice',
            'options_ur': ['Chota', 'Darmiyana', 'Bara'],
            'options_en': ['Small', 'Medium', 'Large'],
            'impacts': ['price'],
            'next': 'q2'
        },
        {
            'id': 'q2',
            'text_ur': 'Kya kaam chahiye?',
            'text_en': 'What services are needed?',
            'input_type': 'choice',
            'options_ur': ['Katai', 'Poday lagana', 'Trimming', 'Full maintenance'],
            'options_en': ['Mowing', 'Planting', 'Trimming', 'Full maintenance'],
            'impacts': ['price', 'complexity'],
            'next': 'q3'
        },
        {
            'id': 'q3',
            'text_ur': 'Kitni baar?',
            'text_en': 'Frequency?',
            'input_type': 'choice',
            'options_ur': ['Aik baar', 'Haftawar', 'Mahana'],
            'options_en': ['Once', 'Weekly', 'Monthly'],
            'impacts': ['price'],
            'next': 'q4'
        },
        {
            'id': 'q4',
            'text_ur': 'Budget?',
            'text_en': 'Budget?',
            'input_type': 'number',
            'impacts': ['price'],
            'next': None
        }
    ],
    'driver': [
        {
            'id': 'q1',
            'text_ur': 'Kis liye chahiye?',
            'text_en': 'What for?',
            'input_type': 'choice',
            'options_ur': ['Daily', 'Event', 'Delivery', 'Rent a car'],
            'options_en': ['Daily', 'Event', 'Delivery', 'Rent a car'],
            'impacts': ['price'],
            'next': 'q2'
        },
        {
            'id': 'q2',
            'text_ur': 'Kitni der ke liye?',
            'text_en': 'For how long?',
            'input_type': 'text',
            'impacts': ['price'],
            'next': 'q3'
        },
        {
            'id': 'q3',
            'text_ur': 'Rasta ya ilaqah?',
            'text_en': 'Route/Area?',
            'input_type': 'text',
            'impacts': [],
            'next': 'q4'
        },
        {
            'id': 'q4',
            'text_ur': 'Budget?',
            'text_en': 'Budget?',
            'input_type': 'number',
            'impacts': ['price'],
            'next': None
        }
    ],
    'nurse_caretaker': [
        {
            'id': 'q1',
            'text_ur': 'Mareez ki qism?',
            'text_en': 'Patient type?',
            'input_type': 'choice',
            'options_ur': ['Elderly', 'Post-surgery', 'Child'],
            'options_en': ['Elderly', 'Post-surgery', 'Child'],
            'impacts': ['price', 'complexity'],
            'next': 'q2'
        },
        {
            'id': 'q2',
            'text_ur': 'Rozana kitne ghante?',
            'text_en': 'Hours per day?',
            'input_type': 'number',
            'impacts': ['price'],
            'next': 'q3'
        },
        {
            'id': 'q3',
            'text_ur': 'Khas mahaarat?',
            'text_en': 'Specific skills?',
            'input_type': 'text',
            'impacts': ['price', 'complexity'],
            'next': 'q4'
        },
        {
            'id': 'q4',
            'text_ur': 'Rehna hai ya sirf visit?',
            'text_en': 'Live-in or visit?',
            'input_type': 'choice',
            'options_ur': ['Rehna', 'Visit'],
            'options_en': ['Live-in', 'Visit'],
            'impacts': ['price'],
            'next': 'q5'
        },
        {
            'id': 'q5',
            'text_ur': 'Kab se shuru?',
            'text_en': 'Start date?',
            'input_type': 'time',
            'impacts': [],
            'next': None
        }
    ],
    'mason_mistri': [
        {
            'id': 'q1',
            'text_ur': 'Kaam ki qism?',
            'text_en': 'Job type?',
            'input_type': 'choice',
            'options_ur': ['Tiles', 'Cement', 'Diwar', 'Full renovation'],
            'options_en': ['Tiles', 'Cement', 'Wall', 'Full renovation'],
            'impacts': ['price', 'complexity'],
            'next': 'q2'
        },
        {
            'id': 'q2',
            'text_ur': 'Kitna area (sq feet)?',
            'text_en': 'Area in sq feet?',
            'input_type': 'number',
            'impacts': ['price', 'duration'],
            'next': 'q3'
        },
        {
            'id': 'q3',
            'text_ur': 'Material shamil hai?',
            'text_en': 'Material included?',
            'input_type': 'yesno',
            'impacts': ['price'],
            'next': 'q4'
        },
        {
            'id': 'q4',
            'text_ur': 'Timeline?',
            'text_en': 'Timeline?',
            'input_type': 'text',
            'impacts': ['urgency'],
            'next': None
        }
    ],
    'cleaner': [
        {
            'id': 'q1',
            'text_ur': 'Kaunsi jagah?',
            'text_en': 'Space type?',
            'input_type': 'choice',
            'options_ur': ['Ghar', 'Office', 'Sofa', 'Carpet', 'Deep clean'],
            'options_en': ['Home', 'Office', 'Sofa', 'Carpet', 'Deep clean'],
            'impacts': ['price', 'duration'],
            'next': 'q2'
        },
        {
            'id': 'q2',
            'text_ur': 'Size (sq feet)?',
            'text_en': 'Size in sq feet?',
            'input_type': 'number',
            'impacts': ['price', 'duration'],
            'next': 'q3'
        },
        {
            'id': 'q3',
            'text_ur': 'Kitni baar?',
            'text_en': 'Frequency?',
            'input_type': 'choice',
            'options_ur': ['Aik baar', 'Haftawar', 'Mahana'],
            'options_en': ['Once', 'Weekly', 'Monthly'],
            'impacts': ['price'],
            'next': 'q4'
        },
        {
            'id': 'q4',
            'text_ur': 'Behtareen waqt?',
            'text_en': 'Preferred time?',
            'input_type': 'time',
            'impacts': [],
            'next': None
        }
    ]
}
