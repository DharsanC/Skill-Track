const fs = require('fs');
const path = require('path');

const weeksData = [
  {
    week_number: 1,
    title: "Python Foundations and Problem-Solving",
    weekly_goal: "Write small, correct Python programs and become comfortable solving beginner coding problems.",
    weekly_outcome: "Write small, correct Python programs.",
    days: [
      {
        day_number: 1,
        title: "Day 1",
        concepts: "Python setup, print(), comments, variables, input() and type conversion.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Canteen Bill Input",
            scenario: "A small canteen needs a simple bill-entry script. Read a customer's name, item name, quantity and unit price, convert numeric inputs to the correct types, then print a clearly formatted bill.",
            complete_when: "All values are read from input; quantity and price are numeric; the output displays the entered details and calculated line amount."
          },
          {
            problem_number: 2,
            title: "Daily Water Log",
            scenario: "A user records the number of glasses of water consumed today. Read the user's name and glass count, convert the count to an integer, and display a personalised summary.",
            complete_when: "The program accepts input, performs the conversion, and prints the correct personalised summary without using conditions or loops."
          }
        ]
      },
      {
        day_number: 2,
        title: "Day 2",
        concepts: "Numeric/string/Boolean data types; arithmetic, comparison and logical operators.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Delivery Charge Calculator",
            scenario: "A local shop charges a fixed delivery fee plus a per-kilometre amount. Read distance and rates, calculate the total charge, and display the result.",
            complete_when: "Correct numeric conversions and arithmetic produce the expected total for whole-number and decimal inputs."
          },
          {
            problem_number: 2,
            title: "Account Detail Validator",
            scenario: "A registration form receives an age and an email-confirmation answer (yes/no). Convert the age, represent confirmation as a Boolean, and use comparison/logical operators to calculate and display simple validity flags.",
            complete_when: "The program correctly displays separate Boolean results for age threshold and confirmation; do not use if/else."
          }
        ]
      },
      {
        day_number: 3,
        title: "Day 3",
        concepts: "if, elif, else; nested conditions and simple decision-making programs.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Electricity Slab Estimate",
            scenario: "Given a household's units consumed, apply the supplied tariff bands and calculate the bill using conditional branches.",
            complete_when: "Boundary values at each tariff band are handled correctly; exactly one applicable pricing path is used."
          },
          {
            problem_number: 2,
            title: "Support Ticket Priority",
            scenario: "A support desk assigns priority from an issue's severity (1–5) and whether service is unavailable. Use nested conditions to print Low, Medium, High or Critical according to a supplied decision rule.",
            complete_when: "Every valid combination maps to the specified priority; invalid severity is reported through a condition."
          }
        ]
      },
      {
        day_number: 4,
        title: "Day 4",
        concepts: "for/while loops, range(), break and continue; loop tracing.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Shift Attendance Counter",
            scenario: "Read attendance status for a fixed number of employees and count present and absent entries using a loop.",
            complete_when: "The program processes the required number of entries and prints accurate totals."
          },
          {
            problem_number: 2,
            title: "ATM PIN Attempts",
            scenario: "Allow a customer up to three PIN attempts using a while loop. Stop immediately when the correct PIN is entered; otherwise report that attempts are exhausted.",
            complete_when: "The loop stops on success, never allows more than three attempts, and uses break appropriately."
          }
        ]
      },
      {
        day_number: 5,
        title: "Day 5",
        concepts: "Strings: indexing, slicing, methods, formatting and character iteration.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Order Reference Inspector",
            scenario: "A warehouse receives reference codes with a fixed prefix and suffix. Extract the required sections using indexing/slicing, normalise case, and print a formatted summary.",
            complete_when: "Correct sections are extracted for valid codes; string methods and formatting are used without introducing list/dictionary concepts."
          },
          {
            problem_number: 2,
            title: "Customer Feedback Counter",
            scenario: "Given one feedback sentence, iterate through its characters and count vowels, spaces and punctuation-free alphabetic characters using string operations.",
            complete_when: "Counts match a manually checked sample; character iteration and string methods are used."
          }
        ]
      },
      {
        day_number: 6,
        title: "Day 6",
        concepts: "Lists, tuples, sets and dictionaries; add, update, remove, search and iterate.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Inventory Update",
            scenario: "A shop stores product quantities in a dictionary. Process a small sequence of add, update, remove and search operations, then display the final inventory.",
            complete_when: "Each operation changes the correct key/value; missing-key searches are handled; final contents are accurate."
          },
          {
            problem_number: 2,
            title: "Unique Attendee Register",
            scenario: "Given a list of event attendees, preserve the original order in a list while using a set to identify unique names; also count each name with a dictionary.",
            complete_when: "Output includes the ordered unique attendee list and correct per-name frequencies; use only the day's collection concepts."
          }
        ]
      },
      {
        day_number: 7,
        title: "Day 7 - Mini Tasks / Projects",
        concepts: "Weekly Synthesis and Practical Project Implementation.",
        checklist: ["Mini Project 1 completed", "Mini Project 2 completed", "Mini Project 3 completed", "Code reviewed and documented"],
        problems: []
      }
    ],
    projects: [
      {
        project_number: 1,
        title: "Task 1 - Personalised Calculator",
        description: "Create a menu-based calculator for addition, subtraction, multiplication and division using input, conditions and loops."
      },
      {
        project_number: 2,
        title: "Task 2 - Number Analysis Tool",
        description: "Accept a list of numbers and display the largest, smallest, sum, average and count of even/odd values."
      },
      {
        project_number: 3,
        title: "Task 3 - Text Inspector",
        description: "Accept a sentence and report its character count, word count, vowel count and reversed text using string/list concepts."
      }
    ]
  },
  {
    week_number: 2,
    title: "Intermediate Python, Functions, OOP and Core DSA",
    weekly_goal: "Organise code into reusable functions and classes, work with files, and solve common beginner/intermediate problems.",
    weekly_outcome: "Organise reusable code, work with files/classes and practise core DSA.",
    days: [
      {
        day_number: 1,
        title: "Day 1",
        concepts: "Functions, parameters, return values, local/global scope and reusable code.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Reusable Invoice Functions",
            scenario: "A small business needs invoice calculations for multiple orders. Write functions that accept item price and quantity, return the line total, and return a final invoice total from supplied line totals.",
            complete_when: "Functions use parameters and return values; local variables are used correctly; repeated calculations are not duplicated."
          },
          {
            problem_number: 2,
            title: "Temperature Conversion Service",
            scenario: "Create reusable functions to convert Celsius to Fahrenheit and Fahrenheit to Celsius. Support positional/default arguments and demonstrate that local variables do not unintentionally modify global state.",
            complete_when: "Both conversions return correct values and scope is explained through a short code comment."
          }
        ]
      },
      {
        day_number: 2,
        title: "Day 2",
        concepts: "Argument types, lambda, modules/imports and virtual environments.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Shipment Fee Rules",
            scenario: "A courier tool calculates a fee from weight and an optional priority surcharge. Implement a function using positional, keyword, default and variable-length arguments; use a lambda to apply a simple per-item adjustment.",
            complete_when: "Calls demonstrate each argument style; lambda output is correct; reusable logic is placed in an importable module."
          },
          {
            problem_number: 2,
            title: "Reusable Tax Module",
            scenario: "Create a small module containing tax-rate constants and a calculation function. Import it into a separate script and run it inside a project virtual environment.",
            complete_when: "The second script imports and uses the module successfully; project dependencies/environment instructions are documented."
          }
        ]
      },
      {
        day_number: 3,
        title: "Day 3",
        concepts: "Exception handling and file read/write/append operations.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Fault-Tolerant Expense Entry",
            scenario: "Read expense amount and category from user input. Handle invalid numeric input with try/except, write valid records to a text or CSV file, and append subsequent entries.",
            complete_when: "Invalid input does not crash the program or get written; valid entries persist and can be read back."
          },
          {
            problem_number: 2,
            title: "Daily Sensor Log Reader",
            scenario: "Read a text file containing one numeric sensor reading per line. Handle a missing file and malformed lines, report valid readings, and use else/finally appropriately.",
            complete_when: "The program distinguishes file errors from invalid records and closes resources reliably."
          }
        ]
      },
      {
        day_number: 4,
        title: "Day 4",
        concepts: "Classes, objects, __init__, attributes, methods and encapsulation.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Bank Account Object",
            scenario: "Create a BankAccount class with an initializer, balance attribute and deposit/withdraw methods. Protect balance updates through methods and reject invalid amounts.",
            complete_when: "Two independent objects maintain separate balances; methods enforce the stated rules; internal state is not changed directly by caller code."
          },
          {
            problem_number: 2,
            title: "Device Registry",
            scenario: "Model a registered device with serial number, owner and status. Instantiate multiple devices and add methods to update status and display a device summary.",
            complete_when: "Constructor values initialise each object; methods update only the selected instance; object state is demonstrated."
          }
        ]
      },
      {
        day_number: 5,
        title: "Day 5",
        concepts: "Inheritance, polymorphism, recursion; implement simple class hierarchies.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Employee Payroll Hierarchy",
            scenario: "Create a base Employee class and two specialised employee classes with different salary calculation methods. Call the same method on each object to demonstrate polymorphism.",
            complete_when: "Subclass behaviour differs appropriately while sharing a common interface; inheritance is used rather than duplicated class structure."
          },
          {
            problem_number: 2,
            title: "Recursive Package Counter",
            scenario: "A warehouse stores nested package counts represented as nested lists. Write a recursive function that counts all numeric package units.",
            complete_when: "The recursive function handles nested and empty lists and returns the correct total without using loops as a substitute for recursion."
          }
        ]
      },
      {
        day_number: 6,
        title: "Day 6",
        concepts: "Linear/binary search, simple sorting, stack/queue basics and Git workflow.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Warehouse SKU Lookup",
            scenario: "Implement linear search for an unsorted SKU list and binary search for a sorted SKU list. Return the matching position or a clear not-found result.",
            complete_when: "Both searches work on present and absent values; binary search is only applied to sorted input."
          },
          {
            problem_number: 2,
            title: "Service Desk Queue",
            scenario: "Use a queue to process support requests in arrival order and a stack to reverse the most recent sequence of completed actions. Include a simple sorting exercise for request priorities and commit the work to Git.",
            complete_when: "Queue is FIFO, stack is LIFO, sorting order is correct, and the repository contains meaningful commits and a README."
          }
        ]
      },
      {
        day_number: 7,
        title: "Day 7 - Mini Tasks / Projects",
        concepts: "Weekly Synthesis and Practical Project Implementation.",
        checklist: ["Mini Project 1 completed", "Mini Project 2 completed", "Mini Project 3 completed", "Code reviewed and documented"],
        problems: []
      }
    ],
    projects: [
      {
        project_number: 1,
        title: "Task 1 - Contact Book",
        description: "Build a command-line contact book using functions, dictionaries, classes and file storage. Add, search, update and delete contacts."
      },
      {
        project_number: 2,
        title: "Task 2 - Expense Tracker",
        description: "Create an expense tracker that stores date, category and amount in a file; handle invalid input with exceptions and show category totals."
      },
      {
        project_number: 3,
        title: "Task 3 - Library Mini-System",
        description: "Use classes and inheritance to represent books and users; support issue/return operations and store basic records in a file."
      }
    ]
  },
  {
    week_number: 3,
    title: "Mathematics for AI: Linear Algebra, Statistics and Probability",
    weekly_goal: "Understand the mathematical ideas that appear in datasets, machine learning models and model training.",
    weekly_outcome: "Understand mathematical foundations used in datasets and model training.",
    days: [
      {
        day_number: 1,
        title: "Day 1",
        concepts: "Scalars, vectors, matrices, dimensions, vector addition and scalar multiplication.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Sensor Calibration Vectors",
            scenario: "Two sensors produce readings represented as equal-length vectors. Add their readings element-wise and multiply one vector by a calibration scalar.",
            complete_when: "Vector dimensions are checked before operations; resulting vector values are correct."
          },
          {
            problem_number: 2,
            title: "Batch Shape Inspector",
            scenario: "Represent a small batch of customer measurements as a matrix. Report rows, columns and dimensions, then form a linear combination of two compatible vectors.",
            complete_when: "Shapes and dimensions are described correctly; only scalar/vector/matrix concepts from this day are used."
          }
        ]
      },
      {
        day_number: 2,
        title: "Day 2",
        concepts: "Dot product, norms, matrix addition/multiplication and transpose.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Product Match Score",
            scenario: "Represent product attributes and customer preferences as vectors. Calculate their dot product and vector norms to compare two candidate products.",
            complete_when: "Dot products and norms are calculated correctly and vector lengths are compatible."
          },
          {
            problem_number: 2,
            title: "Production Matrix Calculator",
            scenario: "Two factories report production in same-shaped matrices. Add the matrices, transpose one report, and multiply compatible small matrices to combine production and allocation values.",
            complete_when: "Matrix dimensions are validated; addition, transpose and multiplication results are correct."
          }
        ]
      },
      {
        day_number: 3,
        title: "Day 3",
        concepts: "Mean, median, mode, range, variance, standard deviation and percentiles.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Delivery-Time Summary",
            scenario: "Given a week's delivery times, calculate mean, median, mode, range, variance, standard deviation and a requested percentile.",
            complete_when: "Each statistic is calculated correctly and the chosen variance convention is stated."
          },
          {
            problem_number: 2,
            title: "Quality-Control Outlier Review",
            scenario: "Given a small batch of measured product weights, calculate summary statistics and identify unusually distant observations using the supplied percentile/outlier rule.",
            complete_when: "Summary values and percentile-based observations are reported accurately; no ML or dataframe tools are required."
          }
        ]
      },
      {
        day_number: 4,
        title: "Day 4",
        concepts: "Probability rules, conditional probability, independence and Bayes' theorem.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Defective Batch Probability",
            scenario: "A supplier has two factories with known production shares and defect rates. Calculate the probability that a randomly selected item is defective and the conditional probability that a defective item came from each factory.",
            complete_when: "Total probability and conditional probability are applied correctly; events are defined clearly."
          },
          {
            problem_number: 2,
            title: "Medical Screening Reasoning",
            scenario: "Given prevalence, sensitivity and specificity for a screening test, calculate the probability that a person actually has the condition after a positive result using Bayes' theorem.",
            complete_when: "Bayes' theorem is set up with the correct prior and likelihood values; result is interpreted without confusing sensitivity with positive predictive probability."
          }
        ]
      },
      {
        day_number: 5,
        title: "Day 5",
        concepts: "Functions, slope, derivatives and partial derivatives; interpret simple graphs.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Cooling Rate Analysis",
            scenario: "A machine's temperature is modelled by a supplied function of time. Calculate the slope between two observations and differentiate the function to estimate the instantaneous rate at a specified time.",
            complete_when: "Average slope and derivative-based instantaneous rate are distinguished and calculated correctly."
          },
          {
            problem_number: 2,
            title: "Two-Input Cost Sensitivity",
            scenario: "A production cost is represented by a supplied two-variable function. Calculate its partial derivatives at a specified operating point and explain how each input affects cost locally.",
            complete_when: "Both partial derivatives are correct and interpreted with respect to their own variables."
          }
        ]
      },
      {
        day_number: 6,
        title: "Day 6",
        concepts: "Loss functions, gradients and gradient descent using small numerical examples.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Prediction Error Calculator",
            scenario: "Given actual and predicted values for a tiny dataset, calculate a supplied loss function and its gradient with respect to the model parameter.",
            complete_when: "Loss and gradient calculations follow the supplied formula and use the same parameter value."
          },
          {
            problem_number: 2,
            title: "One-Parameter Calibration Update",
            scenario: "A calibration parameter has a supplied differentiable loss function. Starting from an initial parameter and learning rate, perform two gradient-descent updates and show each intermediate value.",
            complete_when: "Each update uses the previous parameter and correct gradient; the direction and effect of the learning rate are explained."
          }
        ]
      },
      {
        day_number: 7,
        title: "Day 7 - Mini Tasks / Projects",
        concepts: "Weekly Synthesis and Practical Project Implementation.",
        checklist: ["Mini Project 1 completed", "Mini Project 2 completed", "Mini Project 3 completed", "Code reviewed and documented"],
        problems: []
      }
    ],
    projects: [
      {
        project_number: 1,
        title: "Task 1 - Dataset Statistics Notebook",
        description: "Given a small numeric dataset, calculate mean, median, mode, range, variance and standard deviation; explain what each value tells you."
      },
      {
        project_number: 2,
        title: "Task 2 - Vector and Matrix Practice",
        description: "Create a notebook that performs vector addition, dot product, matrix transpose and matrix multiplication on small examples."
      },
      {
        project_number: 3,
        title: "Task 3 - Gradient Descent Demonstration",
        description: "Use a simple one-variable function and manually/code-wise show how repeated gradient updates move toward a minimum."
      }
    ]
  },
  {
    week_number: 4,
    title: "Data Analysis with NumPy, Pandas, SQL and Visualisation",
    weekly_goal: "Load, inspect, clean and understand a dataset before using it for machine learning.",
    weekly_outcome: "Load, inspect, clean and understand datasets.",
    days: [
      {
        day_number: 1,
        title: "Day 1",
        concepts: "NumPy arrays, dimensions, indexing, slicing and vectorised calculations.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Sensor Array Slice",
            scenario: "A monitoring device stores readings in a NumPy array. Extract a requested time window using slicing, inspect shape/dimensions and calculate a vectorised calibration adjustment.",
            complete_when: "Selected values and resulting shape are correct; calculation is vectorised rather than manually iterated."
          },
          {
            problem_number: 2,
            title: "Branch-wise Stock Matrix",
            scenario: "A retailer stores stock counts by branch and product in a 2D array. Retrieve a branch row, a product column and calculate row-wise or column-wise totals using NumPy aggregation.",
            complete_when: "Indexing, slicing and aggregation return correct dimensions and totals."
          }
        ]
      },
      {
        day_number: 2,
        title: "Day 2",
        concepts: "Pandas Series/DataFrames; load CSV and inspect rows, columns, types and summary statistics.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Customer CSV Audit",
            scenario: "Load a customer CSV into a DataFrame and report its row count, column count, column names, dtypes and first/last records.",
            complete_when: "CSV loads correctly and the requested structural information is reported using DataFrame inspection methods."
          },
          {
            problem_number: 2,
            title: "Clinic Visit Snapshot",
            scenario: "Load a small visit dataset and produce descriptive statistics for numeric columns. Identify which columns are numeric versus categorical from their dtypes.",
            complete_when: "Summary statistics and dtype classifications match the loaded data; no cleaning or grouping is required."
          }
        ]
      },
      {
        day_number: 3,
        title: "Day 3",
        concepts: "Filter, sort, create columns, handle missing values and remove duplicates.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Late Shipment Cleanup",
            scenario: "Filter shipments later than a stated threshold, sort by delay, create a delay-category column, handle missing delay values using a stated rule and remove duplicate records.",
            complete_when: "Filtering, sorting, column creation, missing-value handling and duplicate removal are all demonstrated and row counts are reported."
          },
          {
            problem_number: 2,
            title: "Student Record Correction",
            scenario: "Given student records with missing attendance and duplicate IDs, apply the supplied missing-value rule, remove duplicate rows and select students meeting a marks condition.",
            complete_when: "Cleaned records satisfy the rules and the before/after row counts are shown."
          }
        ]
      },
      {
        day_number: 4,
        title: "Day 4",
        concepts: "GroupBy, aggregation, merge/join and basic feature preparation.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Regional Sales Summary",
            scenario: "Group sales by region and product category, calculate total and average sales, and sort the resulting summary.",
            complete_when: "GroupBy aggregations match manual checks on a small sample; grouping keys and aggregate columns are clear."
          },
          {
            problem_number: 2,
            title: "Order-Customer Merge",
            scenario: "Merge an orders DataFrame with a customer DataFrame using their common customer key, then create a simple per-order derived column.",
            complete_when: "The join type and key are correct, unmatched rows behave as expected, and the derived column is accurate."
          }
        ]
      },
      {
        day_number: 5,
        title: "Day 5",
        concepts: "SQL SELECT, WHERE, ORDER BY, GROUP BY, HAVING, aggregates and joins.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Retail Revenue Query Set",
            scenario: "Write SQL queries to select orders, filter by date/status, sort by amount, group revenue by category and use HAVING to return categories above a supplied total.",
            complete_when: "Queries use the requested SQL clauses correctly and return expected rows on a small test table."
          },
          {
            problem_number: 2,
            title: "College Join Report",
            scenario: "Given Students and Enrolments tables with primary/foreign keys, write a join query to list each student's enrolments and an aggregate query for enrolment counts per course.",
            complete_when: "Join keys are correct; aggregate counts are grouped correctly; no Pandas operations are used."
          }
        ]
      },
      {
        day_number: 6,
        title: "Day 6",
        concepts: "Matplotlib charts and exploratory data analysis: distributions, relationships and outliers.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Call-Centre Distribution Review",
            scenario: "Plot a histogram of call durations and a box plot to inspect distribution and possible outliers. Describe what each chart reveals.",
            complete_when: "Both plots use the correct field and axes; observations refer to visible distribution/outlier patterns."
          },
          {
            problem_number: 2,
            title: "Marketing Relationship Check",
            scenario: "Create a scatter plot for advertising spend versus sales and a bar chart of sales by channel. Write three observations supported by the charts.",
            complete_when: "Charts use appropriate variables and labels; observations are evidence-based and do not claim causation."
          }
        ]
      },
      {
        day_number: 7,
        title: "Day 7 - Mini Tasks / Projects",
        concepts: "Weekly Synthesis and Practical Project Implementation.",
        checklist: ["Mini Project 1 completed", "Mini Project 2 completed", "Mini Project 3 completed", "Code reviewed and documented"],
        problems: []
      }
    ],
    projects: [
      {
        project_number: 1,
        title: "Task 1 - Student Dataset Cleaning",
        description: "Use a provided/small student dataset to inspect columns, handle missing values, remove duplicates and export a cleaned CSV."
      },
      {
        project_number: 2,
        title: "Task 2 - Student Performance EDA",
        description: "Use Pandas and visualisations to compare marks/attendance by subject or category; write five evidence-based observations."
      },
      {
        project_number: 3,
        title: "Task 3 - SQL College Records Practice",
        description: "Create two or three related tables and solve a set of SELECT, aggregate, GROUP BY and JOIN questions. Keep the work focused on SQL and data querying."
      }
    ]
  },
  {
    week_number: 5,
    title: "Machine Learning Foundations and Supervised Learning",
    weekly_goal: "Understand the ML workflow and train your first classical machine-learning models.",
    weekly_outcome: "Understand the ML workflow and train classical supervised models.",
    days: [
      {
        day_number: 1,
        title: "Day 1",
        concepts: "AI/ML/DL distinctions, learning types, features, labels and end-to-end ML workflow.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Loan Workflow Classification",
            scenario: "For a loan dataset, identify the samples, features and target label, then classify the task as supervised learning and explain the inference input/output.",
            complete_when: "Features and target are separated correctly; explanation uses only learning-type and workflow concepts."
          },
          {
            problem_number: 2,
            title: "Equipment Failure Use-Case Map",
            scenario: "Given three scenarios—predicting machine failure, grouping similar machines without labels, and learning actions from rewards—classify each as supervised, unsupervised or reinforcement learning and outline its input/output.",
            complete_when: "Each scenario is mapped to the correct learning type with a concise workflow description."
          }
        ]
      },
      {
        day_number: 2,
        title: "Day 2",
        concepts: "Regression vs classification; train/test split and baseline models.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Rental Price or Occupancy?",
            scenario: "Given two business requests—predict a rental price and predict whether a unit will be occupied—identify regression versus classification, define target variables and select a simple baseline.",
            complete_when: "Task types and target representations are correct; baseline is clearly stated."
          },
          {
            problem_number: 2,
            title: "Fair Holdout Split",
            scenario: "Given a labelled dataset, separate features and target and create a train/test split. Train a simple baseline and report its predictions on the held-out rows.",
            complete_when: "Test data is not used for fitting; features/target and baseline predictions are shown separately."
          }
        ]
      },
      {
        day_number: 3,
        title: "Day 3",
        concepts: "Linear regression: fit a model, predict values and inspect residuals.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Used-Car Price Estimate",
            scenario: "Train a linear regression model on a small used-car dataset using supplied numeric features. Predict the price for one new car and report its residuals on test examples.",
            complete_when: "Model is fitted, predictions are numeric, and residuals are actual minus predicted values."
          },
          {
            problem_number: 2,
            title: "Utility Consumption Forecast",
            scenario: "Fit a linear regression model to predict household electricity use from one supplied feature. Compare actual and predicted values for several records and identify the largest residual.",
            complete_when: "Predictions and residuals are computed correctly; interpretation stays within linear regression."
          }
        ]
      },
      {
        day_number: 4,
        title: "Day 4",
        concepts: "Logistic regression and KNN for classification; compare their behaviour.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Customer Churn Flag",
            scenario: "Train logistic regression on a small labelled churn dataset, produce class probabilities and classify customers using the default threshold.",
            complete_when: "Model fits and returns probabilities/classes; labels are correctly encoded for the task."
          },
          {
            problem_number: 2,
            title: "Nearest Support Category",
            scenario: "Train KNN on a small labelled dataset of support tickets represented by numeric features. Predict categories for new examples and compare behaviour with logistic regression on the same data.",
            complete_when: "KNN uses distance-based neighbours; comparison is based on predictions/behaviour, not advanced evaluation metrics."
          }
        ]
      },
      {
        day_number: 5,
        title: "Day 5",
        concepts: "Decision trees, splitting, depth and overfitting intuition.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Warranty Claim Decision Tree",
            scenario: "Train a decision tree to classify warranty claims using a small tabular dataset. Inspect the first few decision splits and explain how the tree reaches a prediction.",
            complete_when: "Tree is fitted; split rules are inspected and linked to a prediction; depth is controlled."
          },
          {
            problem_number: 2,
            title: "Tree Depth Experiment",
            scenario: "Train decision trees with two different maximum depths on the same training data. Compare their decision complexity and observe whether the deeper tree appears to memorise examples.",
            complete_when: "Both trees use the same data; depth difference is explicit; observations are tied to tree complexity."
          }
        ]
      },
      {
        day_number: 6,
        title: "Day 6",
        concepts: "Random forests and scikit-learn workflow: preprocessing, fit, predict and save a model.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Machine Downtime Classifier",
            scenario: "Train a Random Forest classifier on a supplied equipment dataset using the scikit-learn fit/predict workflow. Apply the provided basic preprocessing and save the trained model.",
            complete_when: "Preprocessing is applied, model is fitted and used for prediction, and the saved model can be loaded for inference."
          },
          {
            problem_number: 2,
            title: "Model Choice Trial",
            scenario: "Fit a decision tree and random forest on the same small dataset. Compare their predictions for a fixed set of records and save the selected model.",
            complete_when: "Both estimators follow fit/predict; comparison uses the same records; model persistence works."
          }
        ]
      },
      {
        day_number: 7,
        title: "Day 7 - Mini Tasks / Projects",
        concepts: "Weekly Synthesis and Practical Project Implementation.",
        checklist: ["Mini Project 1 completed", "Mini Project 2 completed", "Mini Project 3 completed", "Code reviewed and documented"],
        problems: []
      }
    ],
    projects: [
      {
        project_number: 1,
        title: "Task 1 - House Price Prediction",
        description: "Use a small tabular dataset to train a linear regression model and predict house prices. Report the features and target."
      },
      {
        project_number: 2,
        title: "Task 2 - Student Pass/Fail Classifier",
        description: "Train a logistic regression or KNN model using a small student dataset to classify pass/fail. Keep the task to supervised classification."
      },
      {
        project_number: 3,
        title: "Task 3 - Decision Tree vs Random Forest",
        description: "Train both models on the same classification dataset and compare their predictions and basic evaluation results."
      }
    ]
  },
  {
    week_number: 6,
    title: "ML Evaluation, Validation and Model Improvement",
    weekly_goal: "Judge whether a model performs well, recognise common modelling mistakes and improve a reliable workflow.",
    weekly_outcome: "Evaluate models, recognise modelling mistakes and improve workflows.",
    days: [
      {
        day_number: 1,
        title: "Day 1",
        concepts: "Confusion matrix; calculate accuracy, precision, recall and F1 by hand.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Fraud Alert Scorecard",
            scenario: "Given actual and predicted fraud labels for a set of transactions, construct the confusion matrix and calculate accuracy, precision, recall and F1.",
            complete_when: "TP, FP, TN and FN are placed correctly and all four metrics are calculated from the matrix."
          },
          {
            problem_number: 2,
            title: "Clinic Screening Metric",
            scenario: "Given a confusion matrix for a screening model, calculate precision and recall and explain which one better reflects the stated priority of missing as few positive cases as possible.",
            complete_when: "Metrics are correct and the chosen metric is justified using the scenario's stated cost of errors."
          }
        ]
      },
      {
        day_number: 2,
        title: "Day 2",
        concepts: "ROC curve/AUC and threshold trade-offs; regression metrics MAE, MSE, RMSE and R².",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Alert Threshold Comparison",
            scenario: "Given predicted probabilities and true labels, compare two classification thresholds and describe how the ROC curve/AUC represents threshold trade-offs.",
            complete_when: "Positive/negative predictions are recalculated at both thresholds; explanation correctly connects threshold changes to trade-offs."
          },
          {
            problem_number: 2,
            title: "Forecast Error Report",
            scenario: "For a set of actual and predicted house prices, calculate MAE, MSE, RMSE and R-squared using the supplied values or library functions.",
            complete_when: "All regression metrics are calculated on the same observations and interpreted in context."
          }
        ]
      },
      {
        day_number: 3,
        title: "Day 3",
        concepts: "Train/validation/test split, cross-validation and model selection.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Model Selection Without Test Leakage",
            scenario: "Given a small dataset and two candidate models, create train/validation/test partitions, select a model using validation results and use the test set only for final assessment.",
            complete_when: "Test data is held back until selection is complete; each split's role is documented."
          },
          {
            problem_number: 2,
            title: "Fold Stability Check",
            scenario: "Evaluate two candidate classifiers using cross-validation and compare their fold scores and average performance.",
            complete_when: "Same folds are used for both candidates; mean and variation of scores inform the selection."
          }
        ]
      },
      {
        day_number: 4,
        title: "Day 4",
        concepts: "Overfitting, underfitting, bias/variance and regularisation.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Training-Test Gap Diagnosis",
            scenario: "Given training and test scores for several models, label each as likely overfit, underfit or better balanced and justify the diagnosis.",
            complete_when: "Diagnosis follows the train/test pattern and avoids relying on a single score alone."
          },
          {
            problem_number: 2,
            title: "Regularisation Strength Trial",
            scenario: "Train a supplied model with two L1/L2 regularisation strengths and compare model complexity and validation performance.",
            complete_when: "Only the regularisation setting changes; observations connect penalty strength to complexity/performance."
          }
        ]
      },
      {
        day_number: 5,
        title: "Day 5",
        concepts: "Class imbalance, data leakage, feature selection and safe preprocessing.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Rare Event Dataset Review",
            scenario: "Inspect an imbalanced transaction dataset, report class proportions and apply one basic handling strategy from the lesson. Explain why accuracy alone may mislead.",
            complete_when: "Class distribution is reported and the chosen handling approach is tied to the imbalance."
          },
          {
            problem_number: 2,
            title: "Leakage Audit",
            scenario: "Review a workflow in which scaling and feature selection were performed before the train/test split. Identify the leakage point and rewrite the order so preprocessing is fitted only on training data.",
            complete_when: "Leakage is located precisely; corrected order prevents test information from influencing preprocessing."
          }
        ]
      },
      {
        day_number: 6,
        title: "Day 6",
        concepts: "Pipelines and introductory hyperparameter tuning; compare model results systematically.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Reusable Classification Pipeline",
            scenario: "Build a scikit-learn Pipeline containing the day's appropriate preprocessing and one classifier. Evaluate it using a train/test split.",
            complete_when: "Preprocessing and estimator are inside the pipeline; evaluation uses held-out data."
          },
          {
            problem_number: 2,
            title: "Small Parameter Search",
            scenario: "Tune a small set of model hyperparameters using the introductory search method and compare the selected configuration with the default.",
            complete_when: "Search space is limited and explicit; selection uses validation/cross-validation rather than the final test set."
          }
        ]
      },
      {
        day_number: 7,
        title: "Day 7 - Mini Tasks / Projects",
        concepts: "Weekly Synthesis and Practical Project Implementation.",
        checklist: ["Mini Project 1 completed", "Mini Project 2 completed", "Mini Project 3 completed", "Code reviewed and documented"],
        problems: []
      }
    ],
    projects: [
      {
        project_number: 1,
        title: "Task 1 - Model Evaluation Report",
        description: "Take one Week 5 model and produce a confusion matrix, accuracy, precision, recall and F1 report; explain which metric is most meaningful."
      },
      {
        project_number: 2,
        title: "Task 2 - Overfitting Investigation",
        description: "Train a decision tree with different depth settings and compare training vs test performance to observe overfitting."
      },
      {
        project_number: 3,
        title: "Task 3 - Clean ML Pipeline",
        description: "Build a scikit-learn Pipeline with the appropriate preprocessing and one model; evaluate it using a train/test split or cross-validation."
      }
    ]
  },
  {
    week_number: 7,
    title: "Unsupervised Learning and Feature Engineering",
    weekly_goal: "Discover structure in unlabelled data and prepare useful features for model training.",
    weekly_outcome: "Discover structure in unlabelled data and prepare features.",
    days: [
      {
        day_number: 1,
        title: "Day 1",
        concepts: "Unsupervised learning; K-Means algorithm, centroids and clustering workflow.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Store Visitor Segments",
            scenario: "Apply K-Means to a small unlabelled dataset of store visits using two numeric features. Report cluster assignments and centroids.",
            complete_when: "No target labels are used; cluster assignments and centroid values are reported."
          },
          {
            problem_number: 2,
            title: "Machine Usage Groups",
            scenario: "Run K-Means on machine usage measurements and describe each cluster using its centroid values.",
            complete_when: "Clustering workflow is followed and groups are described from the numeric centroids, not invented labels."
          }
        ]
      },
      {
        day_number: 2,
        title: "Day 2",
        concepts: "Choosing K with elbow method; silhouette score intuition and cluster interpretation.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Choose Customer Segment Count",
            scenario: "Run K-Means for several K values on a customer dataset, plot inertia for an elbow review and choose a defensible K.",
            complete_when: "Elbow plot is generated from the same data; selected K is justified by the curve."
          },
          {
            problem_number: 2,
            title: "Cluster Quality Comparison",
            scenario: "Calculate or inspect silhouette scores for two candidate K values and compare what the scores suggest about cluster separation.",
            complete_when: "Scores correspond to the stated K values and interpretation reflects higher/lower separation quality without overclaiming."
          }
        ]
      },
      {
        day_number: 3,
        title: "Day 3",
        concepts: "Hierarchical clustering and DBSCAN concepts; compare when they may be useful.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Product Similarity Dendrogram",
            scenario: "Apply hierarchical clustering to a small set of product measurements and produce a dendrogram. Describe which items merge first.",
            complete_when: "Distance-based merges are read correctly from the dendrogram; no supervised labels are introduced."
          },
          {
            problem_number: 2,
            title: "Noisy GPS Stop Clusters",
            scenario: "Apply DBSCAN to a small coordinate-like numeric dataset with dense groups and noise. Identify core/noise points and explain the role of its parameters.",
            complete_when: "Core/noise identification follows the chosen parameters; comparison with hierarchical clustering stays conceptual."
          }
        ]
      },
      {
        day_number: 4,
        title: "Day 4",
        concepts: "PCA and dimensionality reduction intuition; explained variance concept.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Compress Sensor Features",
            scenario: "Scale a small numeric sensor dataset, apply PCA and project it onto the first two components. Report explained variance.",
            complete_when: "Scaling precedes PCA; two-component output and explained variance are reported correctly."
          },
          {
            problem_number: 2,
            title: "Visualise Customer Profiles",
            scenario: "Apply PCA to a small multi-feature customer dataset and plot the first two components, describing the information retained and lost.",
            complete_when: "Projection uses PCA; interpretation refers to explained variance rather than claiming the plot preserves all information."
          }
        ]
      },
      {
        day_number: 5,
        title: "Day 5",
        concepts: "Feature engineering, categorical encoding, scaling and imputation.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Prepare a Loan Application Table",
            scenario: "Create one meaningful derived feature from supplied columns, one-hot encode a categorical field, scale numeric fields and impute missing values.",
            complete_when: "Each transformation is applied to the intended column type; missing-value strategy and scaling method are stated."
          },
          {
            problem_number: 2,
            title: "Clinic Data Encoding",
            scenario: "Given numeric and categorical patient-visit fields with missing entries, choose and apply suitable imputation, ordinal/one-hot encoding and standardisation or normalisation.",
            complete_when: "Transformations are appropriate to the column types; output is model-ready and transformation choices are documented."
          }
        ]
      },
      {
        day_number: 6,
        title: "Day 6",
        concepts: "Combine preprocessing steps in a pipeline; inspect how features affect model behaviour.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Reusable Feature Preparation Pipeline",
            scenario: "Build a preprocessing pipeline that imputes missing numeric/categorical values, encodes categories and scales numeric columns.",
            complete_when: "All preprocessing steps are composed in a reproducible pipeline and fitted on the supplied training data."
          },
          {
            problem_number: 2,
            title: "Feature Impact Comparison",
            scenario: "Prepare two versions of a small dataset with and without one engineered feature, then inspect how the transformed feature values differ and explain the expected effect on model inputs.",
            complete_when: "Comparison isolates the feature change; explanation is limited to feature representation and preparation, not introducing a new model."
          }
        ]
      },
      {
        day_number: 7,
        title: "Day 7 - Mini Tasks / Projects",
        concepts: "Weekly Synthesis and Practical Project Implementation.",
        checklist: ["Mini Project 1 completed", "Mini Project 2 completed", "Mini Project 3 completed", "Code reviewed and documented"],
        problems: []
      }
    ],
    projects: [
      {
        project_number: 1,
        title: "Task 1 - Customer Segmentation",
        description: "Apply K-Means to a small customer dataset using selected numeric features; visualise and describe the clusters."
      },
      {
        project_number: 2,
        title: "Task 2 - PCA Visual Exploration",
        description: "Scale a small numeric dataset, apply PCA and plot the first two components; describe the variance information."
      },
      {
        project_number: 3,
        title: "Task 3 - Feature Preparation Exercise",
        description: "Prepare a raw tabular dataset by imputing missing values, encoding categories and scaling numeric columns. Do not add a new model beyond this week's preprocessing concepts."
      }
    ]
  },
  {
    week_number: 8,
    title: "Deep Learning Foundations with PyTorch",
    weekly_goal: "Understand how neural networks learn and implement a basic neural network using PyTorch.",
    weekly_outcome: "Understand neural-network learning and implement a basic network.",
    days: [
      {
        day_number: 1,
        title: "Day 1",
        concepts: "Neurons, weights, biases, layers, forward pass and simple network calculations.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Single-Neuron Demand Estimate",
            scenario: "Given input values, weights and a bias for a neuron predicting demand, calculate the weighted sum and show the forward-pass output before activation.",
            complete_when: "Weighted sum and bias are combined correctly; inputs and weights are aligned."
          },
          {
            problem_number: 2,
            title: "Two-Layer Signal Pass",
            scenario: "Given a tiny network's weights and biases, calculate the output of the first layer and pass it to the next layer.",
            complete_when: "Layer-by-layer forward calculations are correct and dimensions are compatible."
          }
        ]
      },
      {
        day_number: 2,
        title: "Day 2",
        concepts: "Activation functions and output layers; choose suitable loss functions.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Activation Output Table",
            scenario: "For supplied neuron values, calculate ReLU, sigmoid, tanh and softmax outputs and compare their ranges/behaviour.",
            complete_when: "Activation functions are applied correctly and softmax outputs sum to approximately one."
          },
          {
            problem_number: 2,
            title: "Choose the Output and Loss",
            scenario: "For two supplied tasks—numeric temperature prediction and multi-class equipment classification—select an appropriate output activation and MSE or cross-entropy loss.",
            complete_when: "Choices match regression versus classification and are justified using the day's concepts."
          }
        ]
      },
      {
        day_number: 3,
        title: "Day 3",
        concepts: "Backpropagation intuition, gradients, gradient descent, SGD and Adam.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Trace a Parameter Update",
            scenario: "Given a simple network parameter, its gradient and learning rate, calculate one gradient-descent update and explain how the error signal moves backward.",
            complete_when: "Updated parameter is correct and explanation distinguishes forward pass from backward gradient flow."
          },
          {
            problem_number: 2,
            title: "Optimizer Behaviour Comparison",
            scenario: "Given a short conceptual training scenario, compare how batch gradient descent, SGD and Adam update parameters and identify which optimiser is being described.",
            complete_when: "Descriptions correctly distinguish the three update approaches without introducing unrelated optimisers."
          }
        ]
      },
      {
        day_number: 4,
        title: "Day 4",
        concepts: "PyTorch tensors, shapes, operations, autograd and device basics.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Tensor Shape Repair",
            scenario: "Create PyTorch tensors representing a batch of sensor data, inspect their shapes, and correct a shape mismatch before an element-wise operation.",
            complete_when: "Tensor shapes are printed and compatible operations execute; mismatch is explained."
          },
          {
            problem_number: 2,
            title: "Autograd Gradient Check",
            scenario: "Create a tensor with gradient tracking, compute a simple scalar expression and use autograd to obtain its gradient. Identify the device used.",
            complete_when: "Gradient matches the analytic result; tensor/device information is reported."
          }
        ]
      },
      {
        day_number: 5,
        title: "Day 5",
        concepts: "Build a small neural network; define model, loss function and optimiser.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Equipment State Classifier",
            scenario: "Build a small feed-forward PyTorch network for a supplied binary equipment-state dataset. Define the model, loss function and optimiser.",
            complete_when: "Model forward pass returns the expected output shape; loss and optimiser are connected correctly."
          },
          {
            problem_number: 2,
            title: "Numeric Energy Predictor",
            scenario: "Create a small PyTorch network for a numeric energy prediction task and run one forward pass plus loss calculation on a tiny batch.",
            complete_when: "Output shape matches target shape; MSE loss is calculated; model stays within the taught architecture."
          }
        ]
      },
      {
        day_number: 6,
        title: "Day 6",
        concepts: "Create a training/evaluation loop with batches, epochs and validation.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Train a Small Defect Classifier",
            scenario: "Create a Dataset/DataLoader and train the week's small network for several epochs. Record training loss and evaluate on validation data.",
            complete_when: "Loop iterates over batches and epochs; optimizer steps occur during training; validation is separate."
          },
          {
            problem_number: 2,
            title: "Learning-Curve Review",
            scenario: "Train the same network for a chosen number of epochs and record training and validation loss. Identify whether the curves suggest overfitting.",
            complete_when: "Both loss histories are recorded; conclusion is based on the observed curves and validation concept."
          }
        ]
      },
      {
        day_number: 7,
        title: "Day 7 - Mini Tasks / Projects",
        concepts: "Weekly Synthesis and Practical Project Implementation.",
        checklist: ["Mini Project 1 completed", "Mini Project 2 completed", "Mini Project 3 completed", "Code reviewed and documented"],
        problems: []
      }
    ],
    projects: [
      {
        project_number: 1,
        title: "Task 1 - Tensor Operations Notebook",
        description: "Use PyTorch tensors to practise creation, shape inspection, indexing, arithmetic and basic autograd."
      },
      {
        project_number: 2,
        title: "Task 2 - Fashion-MNIST Classifier",
        description: "Build and train a small feed-forward neural network on Fashion-MNIST; report test accuracy and loss."
      },
      {
        project_number: 3,
        title: "Task 3 - Training Experiment",
        description: "Train the same small network with two learning rates or optimisers and compare the loss curves. Keep the experiment to the network and training concepts covered this week."
      }
    ]
  },
  {
    week_number: 9,
    title: "Natural Language Processing and Transformer Basics",
    weekly_goal: "Process text data, build a simple NLP model and understand the key ideas behind Transformers.",
    weekly_outcome: "Process text, build a simple NLP model and understand Transformer ideas.",
    days: [
      {
        day_number: 1,
        title: "Day 1",
        concepts: "NLP workflow, text cleaning, normalisation and tokenisation.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Customer Review Normaliser",
            scenario: "Clean a set of customer reviews by lowercasing, removing specified punctuation and normalising whitespace, then tokenise each review.",
            complete_when: "Output is consistently normalised and token boundaries match the stated rules."
          },
          {
            problem_number: 2,
            title: "Support Message Token Audit",
            scenario: "Given raw support messages, compare tokens before and after the specified cleaning operations and report token counts.",
            complete_when: "Token counts are accurate and each preprocessing change is traceable."
          }
        ]
      },
      {
        day_number: 2,
        title: "Day 2",
        concepts: "Stop-word removal, stemming, lemmatisation and text preparation decisions.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Search Query Preparation",
            scenario: "Prepare a set of product-search queries by removing specified stop words and applying stemming or lemmatisation. Compare the resulting tokens.",
            complete_when: "Stop-word list and chosen normalisation method are applied consistently; outputs are compared accurately."
          },
          {
            problem_number: 2,
            title: "Review Text Normalisation Choice",
            scenario: "For a supplied set of customer review terms, apply stemming and lemmatisation and identify where the outputs differ.",
            complete_when: "Both transformations are demonstrated and differences are described without introducing vectorisation."
          }
        ]
      },
      {
        day_number: 3,
        title: "Day 3",
        concepts: "Bag of Words and TF-IDF; convert text into numerical features.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Ticket Vocabulary Matrix",
            scenario: "Build a Bag of Words representation for a small collection of support tickets and display the vocabulary and document-term counts.",
            complete_when: "Vocabulary is consistent across documents and count vectors align with it."
          },
          {
            problem_number: 2,
            title: "News Article TF-IDF",
            scenario: "Create TF-IDF vectors for a few short article snippets and identify terms that receive relatively high weights in particular documents.",
            complete_when: "TF-IDF matrix is generated correctly and interpretation reflects term importance within the collection."
          }
        ]
      },
      {
        day_number: 4,
        title: "Day 4",
        concepts: "Build a basic text classifier/sentiment model using classical ML features.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Restaurant Review Sentiment",
            scenario: "Train a basic positive/negative sentiment classifier using the day's text features and a classical ML model. Predict sentiment for unseen reviews.",
            complete_when: "Text is transformed into the taught feature representation; model is fitted and returns sentiment predictions."
          },
          {
            problem_number: 2,
            title: "Support Ticket Category",
            scenario: "Train a basic text classifier to assign one of a few support categories using the same classical text-feature workflow.",
            complete_when: "Labels and text features are aligned; predictions are produced for held-out examples."
          }
        ]
      },
      {
        day_number: 5,
        title: "Day 5",
        concepts: "Word/sentence embeddings, cosine similarity and semantic matching.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "FAQ Semantic Match",
            scenario: "Represent a small set of FAQ sentences with an available embedding method and use cosine similarity to return the closest match for a query.",
            complete_when: "Vectors are comparable and the highest cosine similarity is selected correctly."
          },
          {
            problem_number: 2,
            title: "Similar Complaint Finder",
            scenario: "Calculate cosine similarity between supplied word/sentence vectors for customer complaints and rank the most similar pair.",
            complete_when: "Cosine similarity is calculated correctly; ranking follows the scores."
          }
        ]
      },
      {
        day_number: 6,
        title: "Day 6",
        concepts: "RNN/LSTM overview, attention, self-attention and Transformer fundamentals.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Context Dependency Explanation",
            scenario: "Given short sentences where a word's meaning depends on earlier words, explain how an RNN/LSTM processes sequence context and what limitation attention addresses.",
            complete_when: "Explanation accurately covers sequence context and attention's role without implementing an unstudied architecture."
          },
          {
            problem_number: 2,
            title: "Self-Attention Walkthrough",
            scenario: "For a tiny supplied token sequence and illustrative attention-weight matrix, identify which tokens attend to which others and describe the high-level Transformer flow.",
            complete_when: "Attention weights are interpreted correctly and the explanation stays at the conceptual level taught."
          }
        ]
      },
      {
        day_number: 7,
        title: "Day 7 - Mini Tasks / Projects",
        concepts: "Weekly Synthesis and Practical Project Implementation.",
        checklist: ["Mini Project 1 completed", "Mini Project 2 completed", "Mini Project 3 completed", "Code reviewed and documented"],
        problems: []
      }
    ],
    projects: [
      {
        project_number: 1,
        title: "Task 1 - Text Cleaning Toolkit",
        description: "Write a Python program that cleans text, tokenises it and applies stop-word removal or lemmatisation."
      },
      {
        project_number: 2,
        title: "Task 2 - Sentiment Classifier",
        description: "Build a small positive/negative sentiment classifier using TF-IDF and a classical ML model; report its evaluation metrics."
      },
      {
        project_number: 3,
        title: "Task 3 - Sentence Similarity Finder",
        description: "Represent a small collection of sentences using an available embedding method or TF-IDF vectors and return the most similar sentence for a query."
      }
    ]
  },
  {
    week_number: 10,
    title: "Generative AI, LLMs and Prompt Engineering",
    weekly_goal: "Understand how to use large language models responsibly and integrate an LLM API into a small application.",
    weekly_outcome: "Use LLMs responsibly and integrate an LLM API.",
    days: [
      {
        day_number: 1,
        title: "Day 1",
        concepts: "Generative AI, LLMs, tokens, context windows, inference and next-token prediction.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Token Budget Estimator",
            scenario: "Given three prompts and their token counts, determine which fit a supplied context-window limit and explain why word count is not an exact token count.",
            complete_when: "Token totals are compared to the stated limit and context-window implications are explained."
          },
          {
            problem_number: 2,
            title: "Next-Token Prediction Trace",
            scenario: "Given a short sequence and candidate next-token probabilities, identify the most likely next token and describe the inference step.",
            complete_when: "Selection follows the supplied probabilities and explanation correctly describes next-token generation."
          }
        ]
      },
      {
        day_number: 2,
        title: "Day 2",
        concepts: "Pretraining vs fine-tuning vs prompting; high-level Transformer/LLM concepts.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Adapt a Support Assistant",
            scenario: "For a support chatbot requirement, decide whether pretraining, fine-tuning or prompting is being described in three proposed approaches and justify the choice.",
            complete_when: "Each approach is classified accurately using the taught distinctions."
          },
          {
            problem_number: 2,
            title: "LLM Lifecycle Explanation",
            scenario: "A team asks how a pretrained LLM responds to a prompt. Explain the high-level Transformer/LLM role and next-token prediction without adding implementation details outside the day's scope.",
            complete_when: "Explanation distinguishes pretraining from inference and describes the high-level generation process."
          }
        ]
      },
      {
        day_number: 3,
        title: "Day 3",
        concepts: "Prompt design: clear task, context, constraints, examples and zero/one/few-shot methods.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Rewrite a Vague Refund Prompt",
            scenario: "Turn a vague refund-support prompt into a precise prompt with task, policy context, constraints and a required output format. Include one example.",
            complete_when: "Prompt contains all required elements and the example demonstrates the expected response."
          },
          {
            problem_number: 2,
            title: "Compare Prompting Styles",
            scenario: "For a fixed product-description task, create zero-shot, one-shot and few-shot prompts and compare the outputs for consistency.",
            complete_when: "All three prompt styles address the same task; examples are included only in the latter two as appropriate."
          }
        ]
      },
      {
        day_number: 4,
        title: "Day 4",
        concepts: "Temperature, top-p, output length and how generation settings affect responses.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Stable Policy Response Settings",
            scenario: "Choose temperature, top-p and output-length settings for a policy-answering assistant where consistency and concise responses are important. Explain the trade-offs.",
            complete_when: "Settings are justified using the day's generation-control concepts; no API integration is required."
          },
          {
            problem_number: 2,
            title: "Creative Description Settings",
            scenario: "Compare two supplied generation configurations for a creative product-description task and predict how temperature/top-p/output length may affect response variation.",
            complete_when: "Comparison correctly explains likely effects without claiming deterministic output."
          }
        ]
      },
      {
        day_number: 5,
        title: "Day 5",
        concepts: "Structured JSON output, schema validation, hallucinations, grounding and human review.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Structured Warranty Extractor",
            scenario: "Prompt an LLM to extract product, purchase date and warranty status into JSON. Validate required fields and reject malformed or missing-field output.",
            complete_when: "Output is parsed and checked against the stated schema; invalid responses are handled explicitly."
          },
          {
            problem_number: 2,
            title: "Grounded Policy Answer Review",
            scenario: "Give an LLM a short supplied policy and an answer containing one unsupported claim. Identify the unsupported statement and require a grounded answer with uncertainty where needed.",
            complete_when: "Unsupported content is identified; revised response uses only supplied facts and flags missing information."
          }
        ]
      },
      {
        day_number: 6,
        title: "Day 6",
        concepts: "Call an LLM API from Python; manage keys securely, parse responses and handle errors.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "LLM FAQ API Client",
            scenario: "Write a Python client that sends a prompt to an LLM API, reads the response and displays it. Load the API key from an environment variable rather than hardcoding it.",
            complete_when: "Request/response flow works; key is not committed or printed; response text is parsed."
          },
          {
            problem_number: 2,
            title: "Resilient API Request",
            scenario: "Extend a small LLM API script to handle an authentication failure, rate limit or missing response with clear error handling.",
            complete_when: "Expected errors are caught and reported clearly; the program does not expose the secret key."
          }
        ]
      },
      {
        day_number: 7,
        title: "Day 7 - Mini Tasks / Projects",
        concepts: "Weekly Synthesis and Practical Project Implementation.",
        checklist: ["Mini Project 1 completed", "Mini Project 2 completed", "Mini Project 3 completed", "Code reviewed and documented"],
        problems: []
      }
    ],
    projects: [
      {
        project_number: 1,
        title: "Task 1 - Prompt Comparison Lab",
        description: "Create three prompt versions for one fixed task (zero-shot, one-shot and few-shot); compare clarity, correctness and output consistency."
      },
      {
        project_number: 2,
        title: "Task 2 - Structured Information Extractor",
        description: "Use an LLM API to extract a few fields from supplied text into JSON, then validate the fields and handle invalid output."
      },
      {
        project_number: 3,
        title: "Task 3 - FAQ Answering Prototype",
        description: "Build a small Python program that answers questions from a fixed FAQ text supplied in the prompt. Add a fallback when the information is not present; do not use vector databases or RAG yet."
      }
    ]
  },
  {
    week_number: 11,
    title: "RAG, Embeddings, Vector Search and AI Backend APIs",
    weekly_goal: "Build a basic retrieval-augmented generation workflow and expose it through a Python API.",
    weekly_outcome: "Build a basic RAG workflow and expose it through a Python API.",
    days: [
      {
        day_number: 1,
        title: "Day 1",
        concepts: "RAG architecture, document loading, text extraction and metadata.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Document Intake Register",
            scenario: "Load a small collection of text/PDF documents, extract their text and attach document name and page/source metadata to each extracted item.",
            complete_when: "Text and source metadata remain associated; unreadable or missing documents are reported."
          },
          {
            problem_number: 2,
            title: "Knowledge Source Inventory",
            scenario: "Given several internal policy documents, create an ingestion summary showing each document's extracted text length and metadata fields needed for later retrieval.",
            complete_when: "Every source is represented and metadata is retained; no chunking or embedding is introduced yet."
          }
        ]
      },
      {
        day_number: 2,
        title: "Day 2",
        concepts: "Chunking, overlap and preserving source/page information.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Policy Chunk Builder",
            scenario: "Split a supplied policy document into chunks using a chosen chunk size and overlap. Preserve source name and page information on every chunk.",
            complete_when: "Chunk boundaries follow the chosen settings and metadata is preserved for every chunk."
          },
          {
            problem_number: 2,
            title: "Chunk Strategy Comparison",
            scenario: "Create two chunk sets from the same document using different chunk sizes/overlap values. Compare whether important sentences remain together and note redundancy.",
            complete_when: "Comparison is based on actual chunk outputs; trade-offs between context and redundancy are described."
          }
        ]
      },
      {
        day_number: 3,
        title: "Day 3",
        concepts: "Embeddings, cosine similarity and vector-store basics.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "FAQ Embedding Similarity",
            scenario: "Generate embeddings for a small set of FAQ passages and a query, calculate cosine similarity and rank passages.",
            complete_when: "Embeddings are generated consistently and passages are ranked by cosine similarity."
          },
          {
            problem_number: 2,
            title: "Vector Store Operations",
            scenario: "Store a small set of text embeddings with IDs and metadata in the taught vector-store option. Demonstrate add, retrieve and basic lookup operations.",
            complete_when: "Stored IDs and metadata can be retrieved; vector-store operations are demonstrated."
          }
        ]
      },
      {
        day_number: 4,
        title: "Day 4",
        concepts: "Retrieve top-k relevant chunks and inspect retrieval quality.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Maintenance Manual Retrieval",
            scenario: "For a technician query, retrieve the top-k chunks from an indexed manual and display their source/page metadata.",
            complete_when: "Top-k results are ranked and source metadata is visible for each result."
          },
          {
            problem_number: 2,
            title: "Retrieval Relevance Audit",
            scenario: "Run several queries against a small document collection, inspect retrieved chunks and label each as relevant or irrelevant to the query.",
            complete_when: "Relevance judgements are tied to the query and returned chunk; poor retrieval cases are identified."
          }
        ]
      },
      {
        day_number: 5,
        title: "Day 5",
        concepts: "Pass retrieved context to an LLM; ground answers and return source references.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Grounded HR Policy Answer",
            scenario: "Pass retrieved HR-policy chunks to an LLM and instruct it to answer only from that context. Include source references and a not-found fallback.",
            complete_when: "Answer is grounded in retrieved text, references are returned, and unsupported questions trigger the fallback."
          },
          {
            problem_number: 2,
            title: "RAG Failure Diagnosis",
            scenario: "Given a query, irrelevant retrieved passages and an incorrect generated answer, identify how retrieval quality caused the failure and revise the context-grounding instruction.",
            complete_when: "Failure is traced to retrieved context; revised prompt constrains the answer to supplied passages."
          }
        ]
      },
      {
        day_number: 6,
        title: "Day 6",
        concepts: "FastAPI routes, Pydantic request/response models and connect the RAG function to an endpoint.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Study Search POST Endpoint",
            scenario: "Create a FastAPI POST route that accepts a question using a Pydantic request model, calls the existing RAG function and returns an answer plus source references.",
            complete_when: "Request/response models validate fields and endpoint connects to the existing retrieval function."
          },
          {
            problem_number: 2,
            title: "RAG API Error Handling",
            scenario: "Add clear API responses for missing input, empty retrieval results and a failed RAG call. Read required configuration from environment variables.",
            complete_when: "Each failure path returns a clear response; configuration is not hardcoded; frontend work is not added."
          }
        ]
      },
      {
        day_number: 7,
        title: "Day 7 - Mini Tasks / Projects",
        concepts: "Weekly Synthesis and Practical Project Implementation.",
        checklist: ["Mini Project 1 completed", "Mini Project 2 completed", "Mini Project 3 completed", "Code reviewed and documented"],
        problems: []
      }
    ],
    projects: [
      {
        project_number: 1,
        title: "Task 1 - Document Chunking and Search",
        description: "Load one or more text/PDF documents, split them into chunks with metadata, create embeddings and retrieve relevant chunks for sample queries."
      },
      {
        project_number: 2,
        title: "Task 2 - Mini RAG Question Answering",
        description: "Connect retrieved chunks to an LLM and answer questions grounded only in the supplied documents. Include source/page references and a 'not found' fallback."
      },
      {
        project_number: 3,
        title: "Task 3 - RAG FastAPI Service",
        description: "Expose the Week 11 RAG question-answering function through a FastAPI POST endpoint with request validation and clear error responses. Keep the interface API-only; frontend integration is outside this week's scope."
      }
    ]
  },
  {
    week_number: 12,
    title: "Capstone: Build, Evaluate and Present an AI Application",
    weekly_goal: "Combine the skills learned in Weeks 1–11 into one coherent, tested and documented AI project.",
    weekly_outcome: "Combine previously learned skills into a tested, documented AI project.",
    days: [
      {
        day_number: 1,
        title: "Day 1",
        concepts: "Choose a real problem, define users, scope, requirements and measurable success criteria.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Capstone Problem Brief",
            scenario: "Choose a real, bounded problem for a defined user group. Write the user problem, intended outcome, inputs, outputs, in-scope features and measurable success criteria.",
            complete_when: "Brief identifies one target user group, a testable outcome and explicit scope boundaries."
          },
          {
            problem_number: 2,
            title: "Acceptance Criteria Draft",
            scenario: "Convert the chosen problem into at least five observable acceptance criteria, including one condition that defines when the AI feature should decline or return no result.",
            complete_when: "Criteria are measurable and directly tied to the defined requirements; no implementation is added."
          }
        ]
      },
      {
        day_number: 2,
        title: "Day 2",
        concepts: "Draw the architecture and prepare the data/document sources; define API contracts.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Architecture Blueprint",
            scenario: "Draw the proposed frontend, backend, data store, AI service and external model components for the selected application. Label how information flows between them.",
            complete_when: "Every required component and its connections are shown; the diagram matches the project scope."
          },
          {
            problem_number: 2,
            title: "Input/Output Contract",
            scenario: "Define the request and response fields for the capstone API and list the data/document sources the system will use.",
            complete_when: "Contract includes field names, expected types and basic validation expectations; sources are identified."
          }
        ]
      },
      {
        day_number: 3,
        title: "Day 3",
        concepts: "Implement the core AI workflow using a method already learned (ML, LLM or RAG).",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Core Workflow Implementation",
            scenario: "Implement the selected core feature using only a method already covered in Weeks 1–11: a classical ML model, an LLM API workflow or a RAG pipeline.",
            complete_when: "Workflow accepts the defined input, performs the chosen AI method and returns the defined output; no new AI technique is introduced."
          },
          {
            problem_number: 2,
            title: "Core Workflow Edge Case",
            scenario: "Run the same core workflow with a representative edge case such as an empty/unknown query or an input with missing required information, and implement the behaviour already specified in the project requirements.",
            complete_when: "Edge case follows the stated requirement and does not introduce an unrelated technology."
          }
        ]
      },
      {
        day_number: 4,
        title: "Day 4",
        concepts: "Connect the AI workflow to backend routes and required data storage; validate inputs.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Backend Integration",
            scenario: "Connect the implemented AI workflow to the planned backend route and required data-store operations. Keep request and response fields consistent with the API contract.",
            complete_when: "Route calls the real workflow; required data operations succeed; response shape matches the contract."
          },
          {
            problem_number: 2,
            title: "Input Validation Pass",
            scenario: "Add validation for missing, malformed and out-of-range inputs using the backend validation approach already learned.",
            complete_when: "Invalid requests are rejected with clear responses and valid requests reach the AI workflow."
          }
        ]
      },
      {
        day_number: 5,
        title: "Day 5",
        concepts: "Test normal and failure cases; evaluate output quality and record limitations.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Capstone Test Matrix",
            scenario: "Write and execute tests for valid, invalid, empty and unexpected inputs, covering normal and failure paths.",
            complete_when: "Tests record input, expected behaviour, actual result and pass/fail status."
          },
          {
            problem_number: 2,
            title: "AI Quality Evaluation",
            scenario: "Create a small evaluation set with expected behaviour for the selected AI feature, score its outputs and document at least two limitations or failure patterns.",
            complete_when: "Evaluation uses explicit expected behaviour; observed failures and limitations are evidence-based."
          }
        ]
      },
      {
        day_number: 6,
        title: "Day 6",
        concepts: "Refine the project, document setup/architecture/results and prepare a short demo.",
        checklist: ["Concepts understood", "Problem 1 done", "Problem 2 done", "Tested and explained"],
        problems: [
          {
            problem_number: 1,
            title: "Fix and Re-Test",
            scenario: "Use test/evaluation findings to fix at least two observed issues, then rerun the affected tests and record before/after results.",
            complete_when: "At least two issues have a documented fix and passing re-test evidence."
          },
          {
            problem_number: 2,
            title: "Release-Ready Explanation",
            scenario: "Prepare the README with setup, architecture, model/method choice, evaluation results and limitations; prepare a short demo explaining the user problem and workflow.",
            complete_when: "Another developer can follow the setup instructions; demo explains what the system does and what it cannot do."
          }
        ]
      },
      {
        day_number: 7,
        title: "Day 7 - Mini Tasks / Projects",
        concepts: "Weekly Synthesis and Practical Project Implementation.",
        checklist: ["Mini Project 1 completed", "Mini Project 2 completed", "Mini Project 3 completed", "Code reviewed and documented"],
        problems: []
      }
    ],
    projects: [
      {
        project_number: 1,
        title: "Task 1 - AI Student Learning Assistant",
        description: "Build a focused assistant using the Student Skill Gap Analyzer idea: accept a learner's skill profile and return a structured list of strengths and skill gaps. Use only methods already studied (Python/data processing and an LLM API or a simple ML model)."
      },
      {
        project_number: 2,
        title: "Task 2 - Document-Based Study Assistant",
        description: "Create a small RAG application that answers questions from a limited set of study notes, returns source references and handles questions that are not answered by the documents."
      },
      {
        project_number: 3,
        title: "Task 3 - Final Evaluation and Portfolio Release",
        description: "Prepare a test set, evaluate the chosen AI feature, fix at least two observed issues, document architecture/setup/limitations and publish the project repository with a short demo. This is a release task for the same capstone, not a new technology topic."
      }
    ]
  }
];

const skillsSeed = [
  { name: "Python Programming Foundations", category: "Core Programming", level: "Proficient", notes: "Variables, control flow, loops, data structures, functions" },
  { name: "Object-Oriented Programming (OOP)", category: "Software Engineering", level: "Proficient", notes: "Classes, objects, inheritance, polymorphism, encapsulation" },
  { name: "Data Structures & Algorithms (Core DSA)", category: "Computer Science", level: "Intermediate", notes: "Searching (linear/binary), sorting, stacks, queues, recursion" },
  { name: "Linear Algebra for AI", category: "Mathematics", level: "Intermediate", notes: "Vectors, matrices, dot products, matrix multiplication, transpositions, norms" },
  { name: "Calculus & Optimization", category: "Mathematics", level: "Intermediate", notes: "Derivatives, partial derivatives, gradients, gradient descent, loss functions" },
  { name: "Probability & Statistics", category: "Mathematics", level: "Intermediate", notes: "Descriptive statistics, variance, percentiles, conditional probability, Bayes' theorem" },
  { name: "Data Manipulation (NumPy & Pandas)", category: "Data Engineering", level: "Intermediate", notes: "Array slicing, vectorization, DataFrames, cleaning, filtering, joins, aggregations" },
  { name: "SQL & Relational Databases", category: "Data Engineering", level: "Intermediate", notes: "Queries, joins, aggregations, GROUP BY, HAVING, table schemas" },
  { name: "Exploratory Data Analysis & Visualization", category: "Data Science", level: "Intermediate", notes: "Matplotlib, distribution plots, boxplots, correlation and scatter analysis" },
  { name: "Supervised Machine Learning", category: "Machine Learning", level: "Intermediate", notes: "Linear/logistic regression, KNN, decision trees, random forests" },
  { name: "ML Validation & Evaluation", category: "Machine Learning", level: "Intermediate", notes: "Confusion matrices, precision/recall/F1, ROC-AUC, cross-validation, train/val/test splits" },
  { name: "Overfitting Prevention & Regularization", category: "Machine Learning", level: "Intermediate", notes: "L1/L2 regularization, bias-variance tradeoff, tree pruning" },
  { name: "Unsupervised Learning & Clustering", category: "Machine Learning", level: "Intermediate", notes: "K-Means, elbow method, silhouette analysis, hierarchical clustering, DBSCAN" },
  { name: "Dimensionality Reduction (PCA)", category: "Machine Learning", level: "Intermediate", notes: "Principal Component Analysis, variance ratio, feature projection" },
  { name: "Feature Engineering & Preprocessing", category: "Data Science", level: "Intermediate", notes: "Scaling, imputation, categorical encoding, scikit-learn pipelines" },
  { name: "Deep Learning Foundations (PyTorch)", category: "Deep Learning", level: "Intermediate", notes: "Tensors, autograd, forward pass, backpropagation, optimizers (SGD, Adam)" },
  { name: "Neural Network Architectures", category: "Deep Learning", level: "Intermediate", notes: "MLPs, activation functions (ReLU, Sigmoid, Softmax), loss functions (MSE, Cross-Entropy)" },
  { name: "Model Training & Evaluation Loops", category: "Deep Learning", level: "Intermediate", notes: "DataLoaders, batch training, epochs, validation curves, learning curve diagnosis" },
  { name: "Natural Language Processing (NLP)", category: "NLP & GenAI", level: "Intermediate", notes: "Text normalization, tokenization, stemming/lemmatization, stop words, Bag of Words, TF-IDF" },
  { name: "Sequence Models & Attention", category: "Deep Learning", level: "Intermediate", notes: "RNN, LSTM intuition, attention mechanisms, self-attention and Transformer fundamentals" },
  { name: "Prompt Engineering & In-Context Learning", category: "NLP & GenAI", level: "Advanced", notes: "Zero-shot, few-shot, system prompts, constraints, structured JSON output" },
  { name: "LLM API Integration & Robustness", category: "AI Engineering", level: "Advanced", notes: "API clients, error handling, rate limiting, temperature/top-p tuning, security" },
  { name: "Embeddings & Vector Search", category: "AI Engineering", level: "Advanced", notes: "Dense text embeddings, cosine similarity, vector stores, nearest-neighbor retrieval" },
  { name: "Retrieval-Augmented Generation (RAG)", category: "AI Engineering", level: "Advanced", notes: "Chunking strategies, document parsing, metadata preservation, grounded synthesis, fallback handling" },
  { name: "AI Backend Service Development (FastAPI)", category: "Backend Engineering", level: "Intermediate", notes: "FastAPI, Pydantic schemas, REST endpoints for AI, environment configuration" },
  { name: "End-to-End AI Application Engineering", category: "AI Engineering", level: "Advanced", notes: "System design, evaluation datasets, qualitative error analysis, testing & production release" }
];

// Write seed_data.json
const outputData = {
  metadata: {
    title: "AI Engineer 12-Week Daily Problem-Solving Plan",
    total_weeks: weeksData.length,
    total_days: weeksData.reduce((acc, w) => acc + w.days.length, 0),
    total_concepts: weeksData.reduce((acc, w) => acc + w.days.filter(d => d.concepts).length, 0),
    total_problems: weeksData.reduce((acc, w) => acc + w.days.reduce((dAcc, d) => dAcc + d.problems.length, 0), 0),
    total_projects: weeksData.reduce((acc, w) => acc + w.projects.length, 0),
    total_skills: skillsSeed.length,
    generated_at: new Date().toISOString()
  },
  weeks: weeksData,
  skills: skillsSeed
};

// Ensure directories
fs.mkdirSync(path.join(__dirname, '../lib/seed'), { recursive: true });
fs.mkdirSync(path.join(__dirname, '../supabase'), { recursive: true });

// Write JSON
fs.writeFileSync(
  path.join(__dirname, '../lib/seed/seed_data.json'),
  JSON.stringify(outputData, null, 2),
  'utf8'
);

// Generate SQL seed script
function escapeSql(str) {
  if (!str) return 'NULL';
  return "'" + str.replace(/'/g, "''") + "'";
}

let sql = `-- =========================================================================
-- Skill Track: 12-Week AI Engineer Learning Plan Seed Script
-- Automatically generated with exact verbatim data from AI_Engineer_12_Week_Learning_Plan.pdf
-- =========================================================================

-- Clear seed templates (if any exist)
TRUNCATE TABLE template_problems CASCADE;
TRUNCATE TABLE template_days CASCADE;
TRUNCATE TABLE template_projects CASCADE;
TRUNCATE TABLE template_weeks CASCADE;
TRUNCATE TABLE template_skills CASCADE;

-- Insert Template Skills
`;

for (const skill of skillsSeed) {
  sql += `INSERT INTO template_skills (name, category, level, notes) VALUES (${escapeSql(skill.name)}, ${escapeSql(skill.category)}, ${escapeSql(skill.level)}, ${escapeSql(skill.notes)});\n`;
}

sql += `\n-- Insert Template Weeks, Days, Problems, and Projects\n`;

for (const week of weeksData) {
  sql += `\n-- WEEK ${week.week_number}: ${week.title.replace(/'/g, "''")}\n`;
  sql += `WITH w${week.week_number} AS (
  INSERT INTO template_weeks (week_number, title, weekly_goal, weekly_outcome)
  VALUES (${week.week_number}, ${escapeSql(week.title)}, ${escapeSql(week.weekly_goal)}, ${escapeSql(week.weekly_outcome)})
  RETURNING id
)\n`;

  // Insert Projects
  for (const proj of week.projects) {
    sql += `INSERT INTO template_projects (week_number, project_number, title, description)
VALUES (${week.week_number}, ${proj.project_number}, ${escapeSql(proj.title)}, ${escapeSql(proj.description)});\n`;
  }

  // Insert Days and Problems
  for (const day of week.days) {
    sql += `INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (${week.week_number}, ${day.day_number}, ${escapeSql(day.title)}, ${escapeSql(day.concepts)}, '${JSON.stringify(day.checklist)}'::jsonb);\n`;

    for (const prob of day.problems) {
      sql += `INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (${week.week_number}, ${day.day_number}, ${prob.problem_number}, ${escapeSql(prob.title)}, ${escapeSql(prob.scenario)}, ${escapeSql(prob.complete_when)});\n`;
    }
  }
}

fs.writeFileSync(path.join(__dirname, '../supabase/seed.sql'), sql, 'utf8');

console.log("=== SEED GENERATION & VERIFICATION SUMMARY ===");
console.log(`Total Weeks:       ${outputData.metadata.total_weeks} (Expected: 12)`);
console.log(`Total Days:        ${outputData.metadata.total_days} (Expected: 84 = 12 * 7)`);
console.log(`Total Concepts:    ${outputData.metadata.total_concepts} (Expected: 84, exactly 1 focus per day)`);
console.log(`Total Problems:    ${outputData.metadata.total_problems} (Expected: 144 = 12 weeks * 6 days * 2 problems)`);
console.log(`Total Projects:    ${outputData.metadata.total_projects} (Expected: 36 = 12 weeks * 3 tasks)`);
console.log(`Total Seed Skills: ${outputData.metadata.total_skills} (Expected: 26 foundational AI Engineer competencies)`);
console.log("JSON generated at: lib/seed/seed_data.json");
console.log("SQL generated at:  supabase/seed.sql");
