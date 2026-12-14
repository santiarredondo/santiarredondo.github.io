<#
.SYNOPSIS
    Lists Intune managed devices that haven't checked in for a number of days.

.DESCRIPTION
    Read-only. Signs in to Microsoft Graph with delegated permissions, reads managed devices,
    and writes those whose last sync is older than -Days to a CSV file.
    Test it in a test tenant before you run it anywhere else.

.PARAMETER Days
    How many days without a check-in makes a device stale. Default 30.

.PARAMETER Path
    Where to write the CSV. Default .\stale-devices.csv

.EXAMPLE
    ./Get-StaleDevices.ps1 -Days 45
#>
[CmdletBinding()]
param(
    [ValidateRange(1, 3650)]
    [int] $Days = 30,
    [string] $Path = ".\stale-devices.csv"
)

#Requires -Version 7.4
#Requires -Modules Microsoft.Graph.DeviceManagement

$ErrorActionPreference = "Stop"

Connect-MgGraph -Scopes "DeviceManagementManagedDevices.Read.All" -NoWelcome

$cutoff = (Get-Date).ToUniversalTime().AddDays(-$Days)
$properties = "id,deviceName,operatingSystem,osVersion,userPrincipalName,lastSyncDateTime,complianceState"

$stale = Get-MgDeviceManagementManagedDevice -All -Property $properties |
    Where-Object { $_.LastSyncDateTime -lt $cutoff } |
    Sort-Object LastSyncDateTime |
    Select-Object DeviceName, OperatingSystem, OsVersion, UserPrincipalName, ComplianceState,
        @{ Name = "LastSync"; Expression = { $_.LastSyncDateTime.ToString("yyyy-MM-dd") } },
        @{ Name = "DaysSinceSync"; Expression = { [int]((Get-Date).ToUniversalTime() - $_.LastSyncDateTime).TotalDays } }

$stale | Export-Csv -Path $Path -NoTypeInformation -Encoding utf8
Write-Host "$($stale.Count) device(s) haven't checked in for $Days days or more. Saved to $Path."
